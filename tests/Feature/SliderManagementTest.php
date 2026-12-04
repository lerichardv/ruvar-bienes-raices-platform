<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\SlideActionType;
use App\Models\Project;
use App\Models\Property;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SliderManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_sliders_screen_can_be_rendered(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $heroSlider = Slider::factory()->hero()->create();
        Slide::factory()->count(2)->create(['slider_id' => $heroSlider->id]);

        $response = $this->actingAs($admin)->get(route('sliders.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/sliders/index')
            ->has('sliders', 1)
            ->where('stats.total_sliders', 1)
            ->where('stats.total_slides', 2)
            ->where('stats.hero_active', true)
            ->where('can.manage', true)
        );
    }

    public function test_slider_can_be_created_and_updated_while_hero_slug_remains_locked(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $this->actingAs($admin)
            ->post(route('sliders.store'), [
                'name' => 'Proyectos Destacados',
                'slug' => 'proyectos-destacados',
                'description' => 'Slider secundario para desarrollos.',
                'autoplay' => true,
                'autoplay_interval_ms' => 5000,
                'show_arrows' => true,
                'show_indicators' => false,
                'is_active' => true,
            ])
            ->assertRedirect(route('sliders.index'));

        $slider = Slider::where('slug', 'proyectos-destacados')->firstOrFail();
        $this->assertSame('Proyectos Destacados', $slider->name);
        $this->assertSame(5000, $slider->autoplay_interval_ms);
        $this->assertFalse($slider->show_indicators);

        $hero = Slider::factory()->hero()->create();

        $this->actingAs($admin)
            ->put(route('sliders.update', $hero), [
                'name' => 'Hero Actualizado',
                'slug' => 'attempted-change',
                'description' => 'Actualizado',
                'autoplay' => false,
                'autoplay_interval_ms' => 8000,
                'show_arrows' => false,
                'show_indicators' => true,
                'is_active' => true,
            ])
            ->assertRedirect(route('sliders.index'));

        $hero->refresh();
        $this->assertSame('hero', $hero->slug);
        $this->assertSame('Hero Actualizado', $hero->name);
        $this->assertFalse($hero->autoplay);
        $this->assertSame(8000, $hero->autoplay_interval_ms);
    }

    public function test_hero_slider_cannot_be_deleted_but_other_sliders_can_be_deleted(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $hero = Slider::factory()->hero()->create();
        $secondary = Slider::factory()->create(['slug' => 'secondary']);
        $uploadedPath = UploadedFile::fake()->image('slide.jpg')->store("sliders/{$secondary->id}", 'public');
        Slide::factory()->create([
            'slider_id' => $secondary->id,
            'image_disk' => 'public',
            'image_path' => $uploadedPath,
        ]);

        $this->actingAs($admin)
            ->delete(route('sliders.destroy', $hero))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('sliders', ['id' => $hero->id]);

        $this->actingAs($admin)
            ->delete(route('sliders.destroy', $secondary))
            ->assertRedirect(route('sliders.index'));

        $this->assertDatabaseMissing('sliders', ['id' => $secondary->id]);
        Storage::disk('public')->assertMissing($uploadedPath);
    }

    public function test_slide_can_be_created_with_optional_description_and_button_omitted(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();

        $response = $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Residencia Minimalista',
            'description' => '',
            'button_label' => '',
            'button_action' => '',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('hero.jpg', 1920, 1080),
        ]);

        $response->assertRedirect(route('sliders.index'));

        $slide = Slide::where('slider_id', $slider->id)->firstOrFail();
        $this->assertSame('Residencia Minimalista', $slide->title);
        $this->assertNull($slide->description);
        $this->assertNull($slide->button_label);
        $this->assertNull($slide->button_action);
        Storage::disk('public')->assertExists($slide->image_path);
    }

    public function test_slide_requires_both_button_label_and_button_action_when_one_is_provided(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();

        $response = $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Slide con Botón Incompleto',
            'button_label' => 'Ver Más',
            'button_action' => '',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('hero.jpg'),
        ]);

        $response->assertSessionHasErrors('button_action');
    }

    public function test_slides_can_be_updated_reordered_toggled_and_deleted(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();

        $slideA = Slide::factory()->create([
            'slider_id' => $slider->id,
            'title' => 'Slide A',
            'sort_order' => 0,
            'is_active' => true,
        ]);
        $slideB = Slide::factory()->create([
            'slider_id' => $slider->id,
            'title' => 'Slide B',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->patch(route('sliders.slides.reorder', $slider), [
                'slide_ids' => [$slideB->id, $slideA->id],
            ])
            ->assertRedirect();

        $this->assertSame(0, $slideB->fresh()->sort_order);
        $this->assertSame(1, $slideA->fresh()->sort_order);

        $this->actingAs($admin)
            ->patch(route('sliders.slides.toggle-status', [$slider, $slideA]))
            ->assertRedirect();
        $this->assertFalse($slideA->fresh()->is_active);

        $this->actingAs($admin)
            ->put(route('sliders.slides.update', [$slider, $slideB]), [
                'title' => 'Slide B Editado',
                'description' => 'Nueva descripción',
                'button_label' => 'Ver Proyectos',
                'button_action' => '#proyectos',
                'open_in_new_tab' => false,
                'is_active' => true,
            ])
            ->assertRedirect(route('sliders.index'));

        $slideB->refresh();
        $this->assertSame('Slide B Editado', $slideB->title);
        $this->assertSame('Nueva descripción', $slideB->description);
        $this->assertSame('Ver Proyectos', $slideB->button_label);
        $this->assertSame('#proyectos', $slideB->button_action);

        $this->actingAs($admin)
            ->delete(route('sliders.slides.destroy', [$slider, $slideA]))
            ->assertRedirect(route('sliders.index'));

        $this->assertDatabaseMissing('slides', ['id' => $slideA->id]);
    }

    public function test_slide_can_be_created_with_whatsapp_property_and_project_actions(): void
    {
        Storage::fake('public');
        $this->seed(SettingSeeder::class);
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();
        $property = Property::factory()->create(['is_active' => true, 'name' => 'Villa Celeste']);
        $project = Project::factory()->create(['is_active' => true, 'name' => 'Torre Norte']);

        // WhatsApp action
        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Slide WhatsApp',
            'button_label' => 'Escribir por WhatsApp',
            'button_action_type' => SlideActionType::Whatsapp->value,
            'button_whatsapp_message' => 'Hola, quiero información.',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('wa.jpg'),
        ])->assertRedirect(route('sliders.index'));

        $waSlide = Slide::where('title', 'Slide WhatsApp')->firstOrFail();
        $this->assertSame(SlideActionType::Whatsapp, $waSlide->button_action_type);
        $this->assertTrue($waSlide->open_in_new_tab);
        $this->assertSame('Hola, quiero información.', $waSlide->button_whatsapp_message);

        // Property action
        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Slide Propiedad',
            'button_label' => 'Ver Villa',
            'button_action_type' => SlideActionType::Property->value,
            'button_property_id' => $property->id,
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('prop.jpg'),
        ])->assertRedirect(route('sliders.index'));

        $propSlide = Slide::where('title', 'Slide Propiedad')->firstOrFail();
        $this->assertSame(SlideActionType::Property, $propSlide->button_action_type);
        $this->assertSame($property->id, $propSlide->button_property_id);

        // Project action
        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Slide Proyecto',
            'button_label' => 'Ver Proyecto',
            'button_action_type' => SlideActionType::Project->value,
            'button_project_id' => $project->id,
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('proj.jpg'),
        ])->assertRedirect(route('sliders.index'));

        $projSlide = Slide::where('title', 'Slide Proyecto')->firstOrFail();
        $this->assertSame(SlideActionType::Project, $projSlide->button_action_type);
        $this->assertSame($project->id, $projSlide->button_project_id);
    }

    public function test_slide_requires_target_id_when_property_or_project_action_is_selected(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();

        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Falta Propiedad',
            'button_label' => 'Ver Propiedad',
            'button_action_type' => SlideActionType::Property->value,
            'button_property_id' => '',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('missing-prop.jpg'),
        ])->assertSessionHasErrors('button_property_id');

        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'title' => 'Falta Proyecto',
            'button_label' => 'Ver Proyecto',
            'button_action_type' => SlideActionType::Project->value,
            'button_project_id' => '',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('missing-proj.jpg'),
        ])->assertSessionHasErrors('button_project_id');
    }

    public function test_slide_badge_text_and_icon_can_be_configured_and_cleared(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $slider = Slider::factory()->hero()->create();

        $this->actingAs($admin)->post(route('sliders.slides.store', $slider), [
            'badge_text' => 'Preventa Exclusiva',
            'badge_icon' => 'Building2',
            'title' => 'Slide con Badge Personalizado',
            'open_in_new_tab' => false,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('badge.jpg'),
        ])->assertRedirect(route('sliders.index'));

        $slide = Slide::latest('id')->firstOrFail();
        $this->assertSame('Preventa Exclusiva', $slide->badge_text);
        $this->assertSame('Building2', $slide->badge_icon);

        $this->actingAs($admin)->put(route('sliders.slides.update', [$slider, $slide]), [
            'badge_text' => '',
            'badge_icon' => 'Sparkles',
            'title' => 'Slide Sin Badge',
            'open_in_new_tab' => false,
            'is_active' => true,
        ])->assertRedirect(route('sliders.index'));

        $slide->refresh();
        $this->assertNull($slide->badge_text);
        $this->assertNull($slide->badge_icon);
    }
}
