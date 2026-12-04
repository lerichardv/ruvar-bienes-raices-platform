<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\SlideActionType;
use App\Models\Project;
use App\Models\Property;
use App\Models\Slide;
use App\Models\Slider;
use Database\Seeders\ProjectSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Database\Seeders\SettingSeeder;
use Database\Seeders\SliderSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeLandingTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_renders_index_page_with_active_hero_slider_projects_and_properties(): void
    {
        $hero = Slider::factory()->hero()->create(['is_active' => true]);
        Slide::factory()->create([
            'slider_id' => $hero->id,
            'title' => 'Slide Uno',
            'description' => null,
            'button_label' => null,
            'button_action' => null,
            'sort_order' => 0,
            'is_active' => true,
        ]);
        Slide::factory()->create([
            'slider_id' => $hero->id,
            'title' => 'Slide Dos Inactivo',
            'sort_order' => 1,
            'is_active' => false,
        ]);

        $activeProject = Project::factory()->create(['is_active' => true, 'name' => 'Proyecto Activo']);
        Project::factory()->create(['is_active' => false, 'name' => 'Proyecto Oculto']);

        Property::factory()->create([
            'project_id' => $activeProject->id,
            'name' => 'Propiedad Activa',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'project_id' => $activeProject->id,
            'name' => 'Propiedad Inactiva',
            'is_active' => false,
        ]);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('heroSlider.slug', 'hero')
            ->has('heroSlider.slides', 1)
            ->where('heroSlider.slides.0.title', 'Slide Uno')
            ->where('heroSlider.slides.0.description', null)
            ->where('heroSlider.slides.0.button_label', null)
            ->has('projects', 1)
            ->where('projects.0.name', 'Proyecto Activo')
            ->where('projects.0.properties_count', 1)
            ->has('properties', 1)
            ->where('properties.0.name', 'Propiedad Activa')
        );
    }

    public function test_home_returns_null_hero_slider_when_hero_is_inactive(): void
    {
        Slider::factory()->hero()->create(['is_active' => false]);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('heroSlider', null)
        );
    }

    public function test_slider_seeder_seeds_hero_slider_with_three_real_estate_slides(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(ProjectSeeder::class);
        $this->seed(SliderSeeder::class);

        $hero = Slider::where('slug', 'hero')->with('slides')->firstOrFail();

        $this->assertTrue($hero->is_active);
        $this->assertCount(3, $hero->slides);
        $this->assertSame('images/sliders/seed/casa-residencial-el-sauce.jpg', $hero->slides[0]->image_path);
        $this->assertSame('images/sliders/seed/torre-mirador-del-valle.jpg', $hero->slides[1]->image_path);
        $this->assertSame('images/sliders/seed/villas-del-pinar-resort.jpg', $hero->slides[2]->image_path);
        $this->assertSame(SlideActionType::Project, $hero->slides[1]->button_action_type);
        $this->assertNotNull($hero->slides[1]->button_project_id);
        $this->assertSame(SlideActionType::Project, $hero->slides[2]->button_action_type);
        $this->assertNotNull($hero->slides[2]->button_project_id);
    }

    public function test_home_shares_organization_contact_settings_for_public_navbar(): void
    {
        $this->seed(SettingSeeder::class);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('siteSettings.phone', '+504 9999-9999')
            ->where('siteSettings.email', 'contacto@ruvarbienesraices.com')
        );
    }

    public function test_home_limits_featured_projects_and_properties_while_reporting_totals(): void
    {
        Project::factory()->count(5)->create(['is_active' => true]);
        Property::factory()->count(8)->create(['is_active' => true]);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->has('projects', 3)
            ->has('properties', 6)
            ->where('totalProjectsCount', 5)
            ->where('totalPropertiesCount', 8)
        );
    }

    public function test_home_resolves_dynamic_whatsapp_property_and_project_slide_actions(): void
    {
        $this->seed(SettingSeeder::class);
        $hero = Slider::factory()->hero()->create(['is_active' => true]);
        $property = Property::factory()->create(['is_active' => true, 'slug' => 'villa-sol']);
        $project = Project::factory()->create(['is_active' => true, 'slug' => 'torre-aurora']);
        $inactiveProperty = Property::factory()->inactive()->create(['slug' => 'villa-oculta']);

        Slide::factory()->create([
            'slider_id' => $hero->id,
            'badge_text' => 'Desarrollos Premium',
            'badge_icon' => 'Building2',
            'button_label' => 'Contactar',
            'button_action_type' => SlideActionType::Whatsapp,
            'button_whatsapp_message' => 'Hola RUVAR',
            'sort_order' => 0,
            'is_active' => true,
        ]);
        Slide::factory()->create([
            'slider_id' => $hero->id,
            'badge_text' => null,
            'badge_icon' => null,
            'button_label' => 'Ver Villa',
            'button_action_type' => SlideActionType::Property,
            'button_property_id' => $property->id,
            'sort_order' => 1,
            'is_active' => true,
        ]);
        Slide::factory()->create([
            'slider_id' => $hero->id,
            'button_label' => 'Ver Torre',
            'button_action_type' => SlideActionType::Project,
            'button_project_id' => $project->id,
            'sort_order' => 2,
            'is_active' => true,
        ]);
        Slide::factory()->create([
            'slider_id' => $hero->id,
            'button_label' => 'Propiedad Oculta',
            'button_action_type' => SlideActionType::Property,
            'button_property_id' => $inactiveProperty->id,
            'sort_order' => 3,
            'is_active' => true,
        ]);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertSee('<meta head-key="og:image" property="og:image" content="'.asset('images/og-ruvar.jpg').'">', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('heroSlider.slides.0.badge_text', 'Desarrollos Premium')
            ->where('heroSlider.slides.0.badge_icon', 'Building2')
            ->where('heroSlider.slides.0.button_action', 'https://wa.me/50499999999?text=Hola%20RUVAR')
            ->where('heroSlider.slides.0.open_in_new_tab', true)
            ->where('heroSlider.slides.1.badge_text', null)
            ->where('heroSlider.slides.1.badge_icon', null)
            ->where('heroSlider.slides.1.button_action', '/propiedades/villa-sol')
            ->where('heroSlider.slides.2.button_action', '/proyectos/torre-aurora')
            ->where('heroSlider.slides.3.button_action', null)
        );
    }
}
