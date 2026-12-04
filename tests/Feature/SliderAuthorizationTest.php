<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SliderAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_guests_are_redirected_from_slider_management_routes(): void
    {
        $slider = Slider::factory()->create();

        $this->get(route('sliders.index'))->assertRedirect(route('login'));
        $this->post(route('sliders.store'), [])->assertRedirect(route('login'));
        $this->put(route('sliders.update', $slider), [])->assertRedirect(route('login'));
    }

    public function test_user_without_sliders_permission_is_forbidden_from_all_slider_routes(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Sliders',
            'slug' => 'sin-acceso-sliders',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $slider = Slider::factory()->create();
        $slide = Slide::factory()->create(['slider_id' => $slider->id]);

        $this->actingAs($user)->get(route('sliders.index'))->assertForbidden();
        $this->actingAs($user)->post(route('sliders.store'), $this->validSliderPayload())->assertForbidden();
        $this->actingAs($user)->put(route('sliders.update', $slider), $this->validSliderPayload())->assertForbidden();
        $this->actingAs($user)->patch(route('sliders.toggle-status', $slider))->assertForbidden();
        $this->actingAs($user)->delete(route('sliders.destroy', $slider))->assertForbidden();
        $this->actingAs($user)->post(route('sliders.slides.store', $slider), [])->assertForbidden();
        $this->actingAs($user)->patch(route('sliders.slides.toggle-status', [$slider, $slide]))->assertForbidden();
        $this->actingAs($user)->delete(route('sliders.slides.destroy', [$slider, $slide]))->assertForbidden();
    }

    public function test_user_with_view_only_permission_can_read_sliders_but_cannot_mutate(): void
    {
        $viewPermission = Permission::where('module', 'sliders')->where('action', 'view')->firstOrFail();
        $viewerRole = Role::create([
            'name' => 'Solo Ver Sliders',
            'slug' => 'solo-ver-sliders',
        ]);
        $viewerRole->permissions()->sync([$viewPermission->id]);

        $user = User::factory()->create(['role_id' => $viewerRole->id]);
        $slider = Slider::factory()->create();
        $slide = Slide::factory()->create(['slider_id' => $slider->id]);

        $this->actingAs($user)
            ->get(route('sliders.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', false)
                ->where('auth.permissions.sliders.view', true)
                ->where('auth.permissions.sliders.manage', false)
            );

        $this->actingAs($user)->post(route('sliders.store'), $this->validSliderPayload())->assertForbidden();
        $this->actingAs($user)->put(route('sliders.update', $slider), $this->validSliderPayload())->assertForbidden();
        $this->actingAs($user)->patch(route('sliders.toggle-status', $slider))->assertForbidden();
        $this->actingAs($user)->delete(route('sliders.destroy', $slider))->assertForbidden();
        $this->actingAs($user)->patch(route('sliders.slides.toggle-status', [$slider, $slide]))->assertForbidden();
    }

    public function test_editor_with_manage_permission_can_manage_sliders_and_slides(): void
    {
        Storage::fake('public');
        $editor = User::where('email', 'javier.herrera@ruvar.com')->firstOrFail();

        $this->actingAs($editor)
            ->get(route('sliders.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', true)
                ->where('auth.permissions.sliders.view', true)
                ->where('auth.permissions.sliders.manage', true)
            );

        $this->actingAs($editor)
            ->post(route('sliders.store'), $this->validSliderPayload())
            ->assertRedirect(route('sliders.index'));

        $slider = Slider::where('slug', 'slider-permitido')->firstOrFail();

        $this->actingAs($editor)
            ->post(route('sliders.slides.store', $slider), [
                'title' => 'Slide Editor',
                'is_active' => true,
                'open_in_new_tab' => false,
                'image' => UploadedFile::fake()->image('slide.jpg'),
            ])
            ->assertRedirect(route('sliders.index'));

        $this->assertDatabaseHas('slides', [
            'slider_id' => $slider->id,
            'title' => 'Slide Editor',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validSliderPayload(): array
    {
        return [
            'name' => 'Slider Permitido',
            'slug' => 'slider-permitido',
            'description' => 'Descripción',
            'autoplay' => true,
            'autoplay_interval_ms' => 5000,
            'show_arrows' => true,
            'show_indicators' => true,
            'is_active' => true,
        ];
    }
}
