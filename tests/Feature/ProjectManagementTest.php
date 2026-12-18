<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_projects_screen_can_be_rendered(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create();
        Property::factory()->count(2)->create(['project_id' => $project->id]);
        Property::factory()->create(['project_id' => null]);

        $response = $this->actingAs($admin)->get(route('projects.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/projects/index')
            ->has('projects', 1)
            ->has('availableProperties', 3)
            ->where('stats.total', 1)
            ->where('stats.assigned_properties', 2)
            ->where('stats.unassigned_properties', 1)
            ->where('can.manage', true)
            ->where('can.manage_properties', true)
        );
    }

    public function test_project_can_be_created_with_gallery_amenities_and_assigned_properties(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $propA = Property::factory()->create(['project_id' => null]);
        $propB = Property::factory()->create(['project_id' => null]);

        $response = $this->actingAs($admin)->post(route('projects.store'), [
            'name' => 'Residencial Monte Real',
            'location' => 'Lomas del Guijarro, Tegucigalpa',
            'short_description' => 'Proyecto exclusivo con seguridad 24/7 y casa club.',
            'description' => 'Proyecto exclusivo con seguridad y casa club.',
            'is_active' => true,
            'amenities' => [
                ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                ['label' => 'Casa Club', 'icon' => 'Building2'],
                ['label' => 'Sendero Ecológico', 'icon' => 'Compass'],
            ],
            'property_ids' => [$propA->id, $propB->id],
            'images' => [
                UploadedFile::fake()->image('cover.jpg'),
                UploadedFile::fake()->image('amenities.jpg'),
            ],
            'cover_selection' => 'new:1',
        ]);

        $response->assertRedirect(route('projects.index'));

        $project = Project::where('name', 'Residencial Monte Real')->firstOrFail();
        $this->assertSame('Lomas del Guijarro, Tegucigalpa', $project->location);
        $this->assertCount(3, $project->amenities);
        $this->assertCount(2, $project->images);

        $cover = $project->images()->where('is_cover', true)->firstOrFail();
        $this->assertSame('amenities.jpg', $cover->original_name);
        Storage::disk('public')->assertExists($cover->path);

        $this->assertSame($project->id, $propA->fresh()?->project_id);
        $this->assertSame($project->id, $propB->fresh()?->project_id);
    }

    public function test_project_can_be_updated_and_reassigned_properties(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create(['name' => 'Proyecto Original']);
        $oldImage = $project->images()->create([
            'disk' => 'public',
            'path' => (string) UploadedFile::fake()->image('old.jpg')->store("projects/{$project->id}", 'public'),
            'original_name' => 'old.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $propKeep = Property::factory()->create(['project_id' => $project->id]);
        $propRemove = Property::factory()->create(['project_id' => $project->id]);
        $propAdd = Property::factory()->create(['project_id' => null]);

        $response = $this->actingAs($admin)->put(route('projects.update', $project), [
            'name' => 'Proyecto Renovado',
            'location' => 'Colonia Palmira, Tegucigalpa',
            'short_description' => 'Resumen actualizado del proyecto.',
            'description' => 'Descripción actualizada.',
            'is_active' => false,
            'amenities' => [
                ['label' => 'Gimnasio', 'icon' => 'Dumbbell'],
                ['label' => 'Pet Park', 'icon' => 'PawPrint'],
            ],
            'property_ids' => [$propKeep->id, $propAdd->id],
            'deleted_image_ids' => [$oldImage->id],
            'images' => [UploadedFile::fake()->image('new.jpg')],
            'image_order' => ['new:0'],
            'cover_selection' => 'new:0',
        ]);

        $response->assertRedirect(route('projects.index'));

        $project->refresh();
        $this->assertSame('Proyecto Renovado', $project->name);
        $this->assertFalse($project->is_active);
        $this->assertCount(1, $project->images);
        $this->assertDatabaseMissing('project_images', ['id' => $oldImage->id]);

        $this->assertSame($project->id, $propKeep->fresh()?->project_id);
        $this->assertSame($project->id, $propAdd->fresh()?->project_id);
        $this->assertNull($propRemove->fresh()?->project_id);
    }

    public function test_project_properties_can_be_synced_from_sheet_endpoint(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create();
        $otherProject = Project::factory()->create();
        $prop1 = Property::factory()->create(['project_id' => $project->id]);
        $prop2 = Property::factory()->create(['project_id' => null]);
        $propInOther = Property::factory()->create(['project_id' => $otherProject->id]);

        $response = $this->actingAs($admin)->patch(route('projects.sync-properties', $project), [
            'property_ids' => [$prop2->id, $propInOther->id],
        ]);

        $response->assertRedirect();
        $this->assertNull($prop1->fresh()?->project_id);
        $this->assertSame($project->id, $prop2->fresh()?->project_id);
        $this->assertSame($otherProject->id, $propInOther->fresh()?->project_id);
    }

    public function test_project_status_can_be_toggled_and_archived(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create(['is_active' => true]);

        $this->actingAs($admin)
            ->patch(route('projects.toggle-status', $project))
            ->assertRedirect();
        $this->assertFalse($project->fresh()?->is_active);

        $this->actingAs($admin)
            ->delete(route('projects.destroy', $project))
            ->assertRedirect(route('projects.index'));
        $this->assertSoftDeleted('projects', ['id' => $project->id]);
    }

    public function test_property_can_be_created_as_json_for_embedded_project_flow(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->create();

        $response = $this->actingAs($admin)->postJson(route('properties.store'), [
            'project_id' => $project->id,
            'name' => 'Casa Modelo A',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '320000',
            'currency' => PropertyCurrency::Usd->value,
            'has_deal' => false,
            'area_source_unit' => 'v2',
            'area_v2' => '450',
            'bedrooms' => 3,
            'bathrooms' => 2.5,
            'floors' => 2,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [['label' => 'Terraza', 'icon' => 'Sun']],
        ]);

        $response->assertCreated()
            ->assertJsonPath('property.name', 'Casa Modelo A')
            ->assertJsonPath('property.project_id', $project->id);
    }

    public function test_public_project_page_displays_active_project_and_its_active_properties(): void
    {
        $project = Project::factory()->create([
            'name' => 'Residencial Vista Alta',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'project_id' => $project->id,
            'name' => 'Unidad Visible',
            'is_active' => true,
        ]);
        Property::factory()->inactive()->create([
            'project_id' => $project->id,
            'name' => 'Unidad Oculta',
        ]);

        $response = $this->get(route('projects.show', $project->slug));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('projects/show')
            ->where('project.name', 'Residencial Vista Alta')
            ->has('properties', 1)
            ->where('properties.0.name', 'Unidad Visible')
        );
    }

    public function test_inactive_project_public_page_is_hidden_from_guests_but_visible_to_authorized_staff(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $inactiveProject = Project::factory()->create([
            'name' => 'Proyecto Privado',
            'is_active' => false,
        ]);

        $this->get(route('projects.show', $inactiveProject->slug))->assertNotFound();

        $this->actingAs($admin)
            ->get(route('projects.show', $inactiveProject->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/show')
                ->where('project.name', 'Proyecto Privado')
            );
    }

    public function test_public_projects_catalog_lists_all_active_projects(): void
    {
        Project::factory()->count(4)->create(['is_active' => true]);
        Project::factory()->create(['is_active' => false]);

        $response = $this->get(route('public.projects.index'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('projects/index')
            ->has('projects', 4)
        );
    }

    public function test_public_project_page_sets_og_image_to_primary_cover_image(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('projects.store'), [
            'name' => 'Torre Mirador OG',
            'location' => 'Lomas del Guijarro',
            'short_description' => 'Proyecto residencial contemporáneo.',
            'description' => 'Proyecto residencial con diseño arquitectónico contemporáneo.',
            'is_active' => true,
            'amenities' => [],
            'images' => [
                UploadedFile::fake()->image('secondary.jpg'),
                UploadedFile::fake()->image('primary-cover.jpg'),
            ],
            'cover_selection' => 'new:1',
        ])->assertRedirect(route('projects.index'));

        $project = Project::where('name', 'Torre Mirador OG')->firstOrFail();
        $coverImage = $project->images()->where('is_cover', true)->firstOrFail();
        $this->assertSame('primary-cover.jpg', $coverImage->original_name);

        $expectedOgImage = url(Storage::disk('public')->url($coverImage->path));

        $publicResponse = $this->get(route('projects.show', $project->slug));
        $publicResponse->assertOk();
        $publicResponse->assertSee('<meta head-key="og:image" property="og:image" content="'.$expectedOgImage.'">', false);
        $publicResponse->assertInertia(fn (Assert $page) => $page
            ->component('projects/show')
            ->where('project.seo_image_url', $expectedOgImage)
            ->where('project.cover_image_url', $coverImage->url)
        );
    }

    public function test_project_faqs_can_be_created_reordered_and_viewed_on_public_page(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('projects.store'), [
            'name' => 'Residencial Las Cumbres',
            'location' => 'Tegucigalpa',
            'short_description' => 'Vistas panorámicas en Tegucigalpa.',
            'description' => '<p><strong>Proyecto</strong> exclusivo con vistas panorámicas.</p>',
            'is_active' => true,
            'amenities' => [],
            'faqs' => [
                ['question' => '¿Cuál es la prima mínima?', 'answer' => 'Desde el 10% del valor.'],
                ['question' => '¿Aceptan financiamiento?', 'answer' => 'Sí, con todos los bancos aliados.'],
            ],
        ])->assertRedirect(route('projects.index'));

        $project = Project::where('name', 'Residencial Las Cumbres')->firstOrFail();
        $this->assertCount(2, $project->faqs);
        $this->assertSame(0, $project->faqs[0]->sort_order);
        $this->assertSame('¿Cuál es la prima mínima?', $project->faqs[0]->question);

        // Reorder FAQs via update
        $this->actingAs($admin)->put(route('projects.update', $project), [
            'name' => 'Residencial Las Cumbres',
            'location' => 'Tegucigalpa',
            'short_description' => 'Vistas panorámicas en Tegucigalpa.',
            'description' => '<p><strong>Proyecto</strong> exclusivo con vistas panorámicas.</p>',
            'is_active' => true,
            'amenities' => [],
            'faqs' => [
                ['question' => '¿Aceptan financiamiento?', 'answer' => 'Sí, con todos los bancos aliados.'],
                ['question' => '¿Cuál es la prima mínima?', 'answer' => 'Desde el 10% del valor.'],
            ],
        ])->assertRedirect(route('projects.index'));

        $this->get(route('projects.show', $project->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/show')
                ->has('project.faqs', 2)
                ->where('project.faqs.0.question', '¿Aceptan financiamiento?')
                ->where('project.faqs.1.question', '¿Cuál es la prima mínima?')
            );
    }

    public function test_rich_text_editor_image_can_be_uploaded(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->postJson(route('dashboard.editor-images.store'), [
            'image' => UploadedFile::fake()->image('plano.jpg', 800, 600),
        ]);

        $response->assertCreated();
        $response->assertJsonStructure(['url']);
    }

    public function test_short_description_is_required_to_create_project(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('projects.store'), [
            'name' => 'Proyecto Sin Resumen',
            'location' => 'Tegucigalpa',
            'short_description' => '',
            'is_active' => true,
            'amenities' => [],
        ])->assertSessionHasErrors('short_description');
    }

    public function test_project_gallery_supports_external_video_link_with_thumbnail_as_cover(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)->post(route('projects.store'), [
            'name' => 'Torre Video Proyecto',
            'location' => 'Tegucigalpa',
            'short_description' => 'Proyecto con recorrido en video.',
            'is_active' => true,
            'amenities' => [],
            'video_links' => ['https://vimeo.com/123456789'],
            'video_thumbnails' => [
                'video_link:0' => UploadedFile::fake()->image('vimeo-thumb.jpg', 1280, 720),
            ],
            'image_order' => ['video_link:0'],
            'cover_selection' => 'video_link:0',
        ])->assertRedirect(route('projects.index'));

        $project = Project::with('images')->where('name', 'Torre Video Proyecto')->firstOrFail();
        $this->assertCount(1, $project->images);
        $this->assertSame('video_link', $project->images[0]->media_type);
        $this->assertTrue($project->images[0]->is_cover);
        $this->assertNotNull($project->images[0]->thumbnail_url);

        $this->get(route('projects.show', $project->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/show')
                ->where('project.cover_image_url', $project->images[0]->thumbnail_url)
                ->where('project.images.0.media_type', 'video_link')
            );
    }
}
