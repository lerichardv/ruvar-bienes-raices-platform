<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Models\Property;
use App\Models\User;
use Database\Seeders\LocalSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocalesManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_dashboard_separates_properties_and_locales(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        Property::factory()->create(['name' => 'Casa Residencial']);
        Property::factory()->local()->create(['name' => 'Local Comercial Centro']);

        $this->actingAs($admin)
            ->get(route('properties.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/properties/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa Residencial')
                ->where('stats.total', 1)
            );

        $this->actingAs($admin)
            ->get(route('locales.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/locales/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Local Comercial Centro')
                ->where('properties.0.property_type', PropertyType::Local->value)
                ->where('stats.total', 1)
            );
    }

    public function test_creating_a_local_sets_property_type_to_local(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->post(route('locales.store'), [
            'name' => 'Local Plaza Miraflores',
            'listing_type' => PropertyListingType::Rent->value,
            'price' => '1800',
            'currency' => PropertyCurrency::Usd->value,
            'area_source_unit' => 'm2',
            'area_v2' => '0',
            'area_m2' => '120',
            'bedrooms' => 0,
            'bathrooms' => 2,
            'floors' => 1,
            'garage_capacity' => 4,
            'is_active' => true,
            'has_deal' => false,
            'amenities' => [],
            'rental_rules' => [],
        ]);

        $response->assertRedirect(route('locales.index'));

        $local = Property::where('name', 'Local Plaza Miraflores')->firstOrFail();
        $this->assertSame(PropertyType::Local, $local->property_type);
    }

    public function test_archived_locales_are_scoped_and_can_be_restored(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        Property::factory()->archived()->create(['name' => 'Propiedad Archivada']);
        $archivedLocal = Property::factory()->local()->archived()->create(['name' => 'Local Archivado']);

        $this->actingAs($admin)
            ->get(route('locales.archived'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/locales/archived')
                ->has('properties', 1)
                ->where('properties.0.name', 'Local Archivado')
            );

        $this->actingAs($admin)
            ->post(route('locales.restore', $archivedLocal))
            ->assertRedirect(route('locales.archived'));

        $this->assertDatabaseHas('properties', [
            'id' => $archivedLocal->id,
            'deleted_at' => null,
            'property_type' => PropertyType::Local->value,
        ]);
    }

    public function test_public_catalogs_and_landing_page_separate_properties_and_locales(): void
    {
        Property::factory()->create(['name' => 'Residencia Las Lomas', 'is_active' => true]);
        $local = Property::factory()->local()->create(['name' => 'Local Torre Morazán', 'is_active' => true]);
        $similarLocal = Property::factory()->local()->create(['name' => 'Local Boulevard Suyapa', 'is_active' => true]);

        $this->get(route('public.properties.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('properties/index')
                ->where('catalogType', PropertyType::Property->value)
                ->has('properties', 1)
                ->where('properties.0.name', 'Residencia Las Lomas')
            );

        $this->get(route('public.locales.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('properties/index')
                ->where('catalogType', PropertyType::Local->value)
                ->has('properties', 2)
            );

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Residencia Las Lomas')
                ->has('locales', 2)
            );

        $this->get(route('locales.show', $local))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('properties/show')
                ->where('property.name', 'Local Torre Morazán')
                ->has('similarProperties', 1)
                ->where('similarProperties.0.id', $similarLocal->id)
            );
    }

    public function test_local_seeder_creates_five_locales_in_different_cities_with_two_images_each(): void
    {
        $this->seed(LocalSeeder::class);

        $locales = Property::with('images')
            ->ofType(PropertyType::Local)
            ->get();

        $this->assertCount(5, $locales);
        $this->assertCount(5, $locales->pluck('city')->filter()->unique());

        foreach ($locales as $local) {
            $this->assertCount(2, $local->images);

            foreach ($local->images as $image) {
                $this->assertFileExists(public_path($image->path));
            }
        }

        // Verify idempotency
        $this->seed(LocalSeeder::class);
        $this->assertCount(5, Property::ofType(PropertyType::Local)->get());
    }
}
