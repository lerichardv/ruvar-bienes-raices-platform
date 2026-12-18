<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use App\Support\PropertyAreaConverter;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PropertyManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_properties_screen_can_be_rendered(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        Property::factory()->count(2)->create();

        $response = $this->actingAs($admin)->get(route('properties.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/properties/index')
            ->has('properties', 2)
            ->where('can.manage', true)
        );
    }

    public function test_sale_property_can_be_created_with_images_and_auto_calculated_areas(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Villa Los Pinos',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '450000',
            'currency' => PropertyCurrency::Usd->value,
            'area_source_unit' => 'v2',
            'area_v2' => '600',
            'area_m2' => '0',
            'construction_area_m2' => null,
            'bedrooms' => 4,
            'bathrooms' => 3.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [
                ['label' => 'Piscina', 'icon' => 'Waves'],
                ['label' => 'Cisterna Privada', 'icon' => null],
            ],
            'images' => [
                UploadedFile::fake()->image('front.jpg'),
                UploadedFile::fake()->image('garden.jpg'),
            ],
            'cover_selection' => 'new:1',
        ]);

        $response->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Villa Los Pinos')->firstOrFail();
        $this->assertSame(600.0, (float) $property->area_v2);
        $this->assertSame(PropertyAreaConverter::varasToMeters(600.0), (float) $property->area_m2);
        $this->assertNull($property->construction_area_m2);
        $this->assertSame(3.5, (float) $property->bathrooms);
        $this->assertNull($property->rental_rules);
        $this->assertCount(2, $property->amenities);
        $this->assertSame('Waves', $property->amenities[0]['icon']);
        $this->assertNull($property->amenities[1]['icon']);

        $images = $property->images()->get();
        $this->assertCount(2, $images);
        $this->assertFalse($images[0]->is_cover);
        $this->assertTrue($images[1]->is_cover);
        $this->assertSame('front.jpg', $images[0]->original_name);
        $this->assertSame('garden.jpg', $images[1]->original_name);
        Storage::disk('public')->assertExists($images[0]->path);
    }

    public function test_rent_property_can_be_created_with_lempiras_and_rental_rules(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Apartamento Ejecutivo Centro',
            'listing_type' => PropertyListingType::Rent->value,
            'price' => '28500',
            'currency' => PropertyCurrency::Hnl->value,
            'area_source_unit' => 'm2',
            'area_v2' => '0',
            'area_m2' => '140',
            'construction_area_m2' => '140',
            'bedrooms' => 2,
            'bathrooms' => 1.5,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [
                ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
            ],
            'rental_rules' => [
                ['label' => 'No se permiten mascotas', 'icon' => 'Ban'],
                ['label' => 'Contrato mínimo 12 meses', 'icon' => null],
            ],
        ]);

        $response->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Apartamento Ejecutivo Centro')->firstOrFail();
        $this->assertSame(PropertyCurrency::Hnl, $property->currency);
        $this->assertSame(PropertyListingType::Rent, $property->listing_type);
        $this->assertSame(140.0, (float) $property->area_m2);
        $this->assertSame(PropertyAreaConverter::metersToVaras(140.0), (float) $property->area_v2);
        $this->assertSame(140.0, (float) $property->construction_area_m2);
        $this->assertCount(2, $property->rental_rules ?? []);
        $this->assertSame('Ban', $property->rental_rules[0]['icon'] ?? null);
    }

    public function test_bathrooms_validation_rejects_non_half_step_values(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Casa Prueba Baños',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '150000',
            'currency' => PropertyCurrency::Usd->value,
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2.3,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [],
        ]);

        $response->assertSessionHasErrors(['bathrooms']);
        $this->assertDatabaseMissing('properties', ['name' => 'Casa Prueba Baños']);
    }

    public function test_property_can_be_updated_and_images_removed(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->forRent()->create([
            'name' => 'Casa Original',
        ]);

        $storedPath = UploadedFile::fake()->image('old.jpg')->store("properties/{$property->id}", 'public');
        $oldImage = $property->images()->create([
            'disk' => 'public',
            'path' => (string) $storedPath,
            'original_name' => 'old.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $response = $this->actingAs($admin)->put(route('properties.update', $property), [
            'name' => 'Casa Actualizada',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '320000',
            'currency' => PropertyCurrency::Usd->value,
            'area_source_unit' => 'm2',
            'area_m2' => '250',
            'construction_area_m2' => '195.5',
            'bedrooms' => 4,
            'bathrooms' => 2.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => false,
            'amenities' => [
                ['label' => 'Terraza', 'icon' => 'Sun'],
            ],
            'deleted_image_ids' => [$oldImage->id],
            'images' => [
                UploadedFile::fake()->image('updated.jpg'),
            ],
            'cover_selection' => 'new:0',
        ]);

        $response->assertRedirect(route('properties.index'));

        $property->refresh();
        $this->assertSame('Casa Actualizada', $property->name);
        $this->assertSame(PropertyListingType::Sale, $property->listing_type);
        $this->assertNull($property->rental_rules);
        $this->assertFalse($property->is_active);
        $this->assertSame(195.5, (float) $property->construction_area_m2);

        Storage::disk('public')->assertMissing((string) $storedPath);
        $this->assertCount(1, $property->images);
        $this->assertTrue($property->images->first()?->is_cover ?? false);
    }

    public function test_property_active_status_can_be_toggled(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->create(['is_active' => true]);

        $response = $this->actingAs($admin)->patch(route('properties.toggle-status', $property));

        $response->assertRedirect();
        $this->assertFalse($property->fresh()?->is_active ?? true);
    }

    public function test_property_is_archived_with_soft_delete_and_preserves_images(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->create();

        $storedPath = UploadedFile::fake()->image('keep.jpg')->store("properties/{$property->id}", 'public');
        $property->images()->create([
            'disk' => 'public',
            'path' => (string) $storedPath,
            'original_name' => 'keep.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $response = $this->actingAs($admin)->delete(route('properties.destroy', $property));

        $response->assertRedirect(route('properties.index'));
        $this->assertSoftDeleted('properties', ['id' => $property->id]);
        Storage::disk('public')->assertExists((string) $storedPath);
    }

    public function test_property_gallery_images_can_be_reordered_across_existing_and_new_uploads(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->create();

        $imgA = $property->images()->create([
            'disk' => 'public',
            'path' => (string) UploadedFile::fake()->image('first.jpg')->store("properties/{$property->id}", 'public'),
            'original_name' => 'first.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $imgB = $property->images()->create([
            'disk' => 'public',
            'path' => (string) UploadedFile::fake()->image('second.jpg')->store("properties/{$property->id}", 'public'),
            'original_name' => 'second.jpg',
            'sort_order' => 1,
            'is_cover' => false,
        ]);

        $response = $this->actingAs($admin)->put(route('properties.update', $property), [
            'name' => $property->name,
            'listing_type' => $property->listing_type->value,
            'price' => (string) $property->price,
            'currency' => $property->currency->value,
            'area_source_unit' => 'v2',
            'area_v2' => (string) $property->area_v2,
            'bedrooms' => $property->bedrooms,
            'bathrooms' => (float) $property->bathrooms,
            'floors' => $property->floors,
            'garage_capacity' => $property->garage_capacity,
            'is_active' => $property->is_active,
            'amenities' => $property->amenities,
            'rental_rules' => $property->rental_rules ?? [],
            'images' => [
                UploadedFile::fake()->image('middle-new.jpg'),
            ],
            'image_order' => [
                "existing:{$imgB->id}",
                'new:0',
                "existing:{$imgA->id}",
            ],
            'cover_selection' => "existing:{$imgA->id}",
        ]);

        $response->assertRedirect(route('properties.index'));

        $ordered = $property->fresh('images')?->images;
        $this->assertNotNull($ordered);
        $this->assertCount(3, $ordered);
        $this->assertSame(['second.jpg', 'middle-new.jpg', 'first.jpg'], $ordered->pluck('original_name')->all());
        $this->assertSame([0, 1, 2], $ordered->pluck('sort_order')->all());
        $this->assertFalse($ordered[0]->is_cover);
        $this->assertFalse($ordered[1]->is_cover);
        $this->assertTrue($ordered[2]->is_cover);
    }

    public function test_property_can_enable_and_disable_deal_price(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $createResponse = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Residencia Oferta',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '500000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => true,
            'deal_price' => '445000',
            'area_source_unit' => 'v2',
            'area_v2' => '500',
            'bedrooms' => 4,
            'bathrooms' => 3.0,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ]);

        $createResponse->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Residencia Oferta')->firstOrFail();
        $this->assertTrue($property->has_deal);
        $this->assertSame(445000.0, (float) $property->deal_price);

        $this->actingAs($admin)
            ->get(route('properties.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('properties.0.has_deal', true)
                ->where('properties.0.deal_price', 445000)
            );

        $updateResponse = $this->actingAs($admin)->put(route('properties.update', $property), [
            'name' => 'Residencia Oferta',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '500000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'deal_price' => '445000',
            'area_source_unit' => 'v2',
            'area_v2' => '500',
            'bedrooms' => 4,
            'bathrooms' => 3.0,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ]);

        $updateResponse->assertRedirect(route('properties.index'));

        $property->refresh();
        $this->assertFalse($property->has_deal);
        $this->assertNull($property->deal_price);
    }

    public function test_deal_price_requires_valid_lower_amount_when_enabled(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $missingResponse = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Propiedad Sin Monto Oferta',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '200000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => true,
            'deal_price' => null,
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2.0,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [],
        ]);

        $missingResponse->assertSessionHasErrors(['deal_price']);

        $higherResponse = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Propiedad Oferta Alta',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '200000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => true,
            'deal_price' => '220000',
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2.0,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [],
        ]);

        $higherResponse->assertSessionHasErrors(['deal_price']);
    }

    public function test_amenities_and_rental_rules_accept_any_valid_lucide_icon_and_reject_invalid_strings(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $validResponse = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Propiedad Íconos Lucide',
            'listing_type' => PropertyListingType::Rent->value,
            'price' => '1800',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '250',
            'bedrooms' => 2,
            'bathrooms' => 2.0,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [
                ['label' => 'Sala Amueblada', 'icon' => 'Armchair'],
                ['label' => 'Cerca Perimetral', 'icon' => 'Fence'],
            ],
            'rental_rules' => [
                ['label' => 'Sin fiestas nocturnas', 'icon' => 'MoonStar'],
            ],
        ]);

        $validResponse->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Propiedad Íconos Lucide')->firstOrFail();
        $this->assertSame('Armchair', $property->amenities[0]['icon']);
        $this->assertSame('Fence', $property->amenities[1]['icon']);
        $this->assertSame('MoonStar', $property->rental_rules[0]['icon'] ?? null);

        $invalidResponse = $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Propiedad Ícono Inválido',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '180000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '250',
            'bedrooms' => 2,
            'bathrooms' => 2.0,
            'floors' => 1,
            'garage_capacity' => 1,
            'is_active' => true,
            'amenities' => [
                ['label' => 'Inválido', 'icon' => '<script>alert(1)</script>'],
            ],
        ]);

        $invalidResponse->assertSessionHasErrors(['amenities.0.icon']);
    }

    public function test_property_can_be_assigned_and_unassigned_to_a_project_via_sheet_endpoint(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create(['name' => 'Torre Ruvar']);
        $property = Property::factory()->create(['project_id' => null]);

        $this->actingAs($admin)
            ->patch(route('properties.assign-project', $property), [
                'project_id' => $project->id,
            ])
            ->assertRedirect();

        $this->assertSame($project->id, $property->fresh()?->project_id);

        $this->actingAs($admin)
            ->patch(route('properties.assign-project', $property), [
                'project_id' => null,
            ])
            ->assertRedirect();

        $this->assertNull($property->fresh()?->project_id);
    }

    public function test_property_can_be_created_with_a_project_id(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create();

        $response = $this->actingAs($admin)->post(route('properties.store'), [
            'project_id' => $project->id,
            'quantity' => 1,
            'name' => 'Residencia Asignada',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '290000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '350',
            'bedrooms' => 3,
            'bathrooms' => 2.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ]);

        $response->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Residencia Asignada')->firstOrFail();
        $this->assertSame($project->id, $property->project_id);
    }

    public function test_properties_screen_reports_archived_and_deleted_project_states(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $archivedProject = Project::factory()->archived()->create(['name' => 'Proyecto Archivado Test']);
        $propWithArchived = Property::factory()->create(['project_id' => $archivedProject->id]);
        $propWithDeleted = Property::factory()->create([
            'project_id' => null,
            'deleted_project_name' => 'Proyecto Borrado Test',
        ]);

        $response = $this->actingAs($admin)->get(route('properties.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/properties/index')
            ->where('properties', function ($properties) use ($propWithArchived, $propWithDeleted): bool {
                $collection = collect($properties);
                $archivedRow = $collection->firstWhere('id', $propWithArchived->id);
                $deletedRow = $collection->firstWhere('id', $propWithDeleted->id);

                return ($archivedRow['project']['is_archived'] ?? false) === true
                    && ($archivedRow['project']['name'] ?? null) === 'Proyecto Archivado Test'
                    && is_array($deletedRow)
                    && array_key_exists('project', $deletedRow)
                    && $deletedRow['project'] === null
                    && ($deletedRow['deleted_project_name'] ?? null) === 'Proyecto Borrado Test';
            })
        );
    }

    public function test_property_description_can_be_saved_and_exposed_for_seo_meta_and_og_image(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Villa Mirador SEO',
            'description' => 'Residencia contemporánea con acabados de lujo, piscina infinita y vista panorámica a toda la ciudad.',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '520000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '750',
            'bedrooms' => 4,
            'bathrooms' => 3.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
            'images' => [
                UploadedFile::fake()->image('featured-villa.jpg'),
            ],
            'cover_selection' => 'new:0',
        ])->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Villa Mirador SEO')->firstOrFail();
        $this->assertSame(
            'Residencia contemporánea con acabados de lujo, piscina infinita y vista panorámica a toda la ciudad.',
            $property->description,
        );

        $coverImage = $property->images()->where('is_cover', true)->firstOrFail();
        $expectedOgImage = url(Storage::disk('public')->url($coverImage->path));

        $publicResponse = $this->get(route('properties.show', $property->slug));
        $publicResponse->assertOk();
        $publicResponse->assertSee('<meta head-key="description" name="description" content="Residencia contemporánea con acabados de lujo, piscina infinita y vista panorámica a toda la ciudad.">', false);
        $publicResponse->assertSee('<meta head-key="og:image" property="og:image" content="'.$expectedOgImage.'">', false);
        $publicResponse->assertInertia(fn (Assert $page) => $page
            ->component('properties/show')
            ->where('property.name', 'Villa Mirador SEO')
            ->where('property.description', $property->description)
            ->where('property.seo_description', $property->description)
            ->where('property.seo_image_url', $expectedOgImage)
        );
    }

    public function test_inactive_property_public_page_is_hidden_from_guests_but_visible_to_authorized_staff(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $inactiveProperty = Property::factory()->inactive()->create([
            'name' => 'Propiedad Oculta',
            'description' => 'Descripción interna de prueba.',
        ]);

        $this->get(route('properties.show', $inactiveProperty->slug))->assertNotFound();

        $this->actingAs($admin)
            ->get(route('properties.show', $inactiveProperty->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('properties/show')
                ->where('property.name', 'Propiedad Oculta')
            );
    }

    public function test_public_property_page_includes_active_similar_properties_excluding_current(): void
    {
        $project = Project::factory()->create(['is_active' => true]);
        $current = Property::factory()->create([
            'project_id' => $project->id,
            'name' => 'Propiedad Principal',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'project_id' => $project->id,
            'name' => 'Propiedad Similar Mismo Proyecto',
            'is_active' => true,
        ]);
        Property::factory()->inactive()->create([
            'project_id' => $project->id,
            'name' => 'Propiedad Inactiva',
        ]);

        $response = $this->get(route('properties.show', $current->slug));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('properties/show')
            ->where('property.name', 'Propiedad Principal')
            ->has('similarProperties', 1)
            ->where('similarProperties.0.name', 'Propiedad Similar Mismo Proyecto')
        );
    }

    public function test_public_properties_catalog_lists_all_active_properties(): void
    {
        Property::factory()->count(7)->create(['is_active' => true]);
        Property::factory()->inactive()->create();

        $response = $this->get(route('public.properties.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('properties/index')
            ->has('properties', 7)
        );
    }

    public function test_property_address_can_be_saved_updated_and_displayed_publicly(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Casa con Dirección',
            'address' => '  Lomas del Guijarro, Blvd. Morazán, Tegucigalpa  ',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '320000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '500',
            'bedrooms' => 3,
            'bathrooms' => 2.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ])->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Casa con Dirección')->firstOrFail();
        $this->assertSame('Lomas del Guijarro, Blvd. Morazán, Tegucigalpa', $property->address);

        $this->get(route('properties.show', $property->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('properties/show')
                ->where('property.address', 'Lomas del Guijarro, Blvd. Morazán, Tegucigalpa')
            );

        $this->actingAs($admin)->put(route('properties.update', $property), [
            'name' => 'Casa con Dirección',
            'address' => '',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '320000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '500',
            'bedrooms' => 3,
            'bathrooms' => 2.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ])->assertRedirect(route('properties.index'));

        $this->assertNull($property->fresh()->address);
    }

    public function test_property_gallery_supports_video_upload_external_link_and_cover_thumbnail_rule(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        // Reject non-video file in videos[]
        $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Casa Video Inválido',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '250000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '400',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
            'videos' => [UploadedFile::fake()->create('documento.pdf', 100, 'application/pdf')],
        ])->assertSessionHasErrors('videos.0');

        // Reject setting video as cover without a thumbnail
        $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Casa Video Sin Miniatura',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '250000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '400',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
            'video_links' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
            'cover_selection' => 'video_link:0',
        ])->assertSessionHasErrors('cover_selection');

        // Allow video as cover when thumbnail is provided
        $this->actingAs($admin)->post(route('properties.store'), [
            'name' => 'Casa Con Video Portada',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '250000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '400',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
            'videos' => [UploadedFile::fake()->create('tour.mp4', 2048, 'video/mp4')],
            'video_links' => ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
            'video_thumbnails' => [
                'video_upload:0' => UploadedFile::fake()->image('video-cover.jpg', 1280, 720),
            ],
            'image_order' => ['video_upload:0', 'video_link:0'],
            'cover_selection' => 'video_upload:0',
        ])->assertRedirect(route('properties.index'));

        $property = Property::with('images')->where('name', 'Casa Con Video Portada')->firstOrFail();
        $this->assertCount(2, $property->images);
        $this->assertSame('video_upload', $property->images[0]->media_type);
        $this->assertTrue($property->images[0]->is_cover);
        $this->assertNotNull($property->images[0]->thumbnail_url);
        $this->assertSame('video_link', $property->images[1]->media_type);
    }

    public function test_quantity_is_required_when_project_is_assigned_and_null_otherwise(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create();

        // Missing quantity when project_id is provided should fail validation
        $this->actingAs($admin)->post(route('properties.store'), [
            'project_id' => $project->id,
            'name' => 'Modelo Sin Cantidad',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '180000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ])->assertSessionHasErrors('quantity');

        // Valid quantity with project_id persists
        $this->actingAs($admin)->post(route('properties.store'), [
            'project_id' => $project->id,
            'quantity' => 6,
            'name' => 'Modelo Con Cantidad',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '180000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ])->assertRedirect(route('properties.index'));

        $withProject = Property::where('name', 'Modelo Con Cantidad')->firstOrFail();
        $this->assertSame(6, $withProject->quantity);

        // Removing project_id clears quantity to null
        $this->actingAs($admin)->put(route('properties.update', $withProject), [
            'project_id' => 'none',
            'quantity' => 6,
            'name' => 'Modelo Independiente',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '180000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '300',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ])->assertRedirect(route('properties.index'));

        $this->assertNull($withProject->fresh()->quantity);
    }
}
