<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Property;
use App\Models\Slide;
use App\Models\Slider;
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
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('heroSlider', null)
        );
    }

    public function test_slider_seeder_seeds_hero_slider_with_three_real_estate_slides(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(SliderSeeder::class);

        $hero = Slider::where('slug', 'hero')->with('slides')->firstOrFail();

        $this->assertTrue($hero->is_active);
        $this->assertCount(3, $hero->slides);
        $this->assertSame('images/sliders/seed/hero-luxury-residence.jpg', $hero->slides[0]->image_path);
        $this->assertSame('images/sliders/seed/hero-penthouse-skyline.jpg', $hero->slides[1]->image_path);
        $this->assertSame('images/sliders/seed/hero-gated-community.jpg', $hero->slides[2]->image_path);
    }

    public function test_home_shares_organization_contact_settings_for_public_navbar(): void
    {
        $this->seed(SettingSeeder::class);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->where('siteSettings.phone', '+504 9999-9999')
            ->where('siteSettings.email', 'contacto@ruvarbienesraices.com')
        );
    }
}
