<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SettingAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(SettingSeeder::class);
    }

    public function test_guests_are_redirected_from_configuration_routes(): void
    {
        $setting = Setting::where('key', 'phone')->firstOrFail();

        $this->get(route('configuration.index'))->assertRedirect(route('login'));
        $this->put(route('configuration.update', $setting), ['value' => '+504 0000-0000'])
            ->assertRedirect(route('login'));
    }

    public function test_user_without_configuracion_permission_is_forbidden(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Configuracion',
            'slug' => 'sin-acceso-configuracion',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $setting = Setting::where('key', 'phone')->firstOrFail();

        $this->actingAs($user)->get(route('configuration.index'))->assertForbidden();
        $this->actingAs($user)
            ->put(route('configuration.update', $setting), ['value' => '+504 0000-0000'])
            ->assertForbidden();
    }

    public function test_user_with_view_only_permission_can_view_but_cannot_update_settings(): void
    {
        $viewPermission = Permission::where('module', 'configuracion')
            ->where('action', 'view')
            ->firstOrFail();
        $viewerRole = Role::create([
            'name' => 'Solo Ver Configuracion',
            'slug' => 'solo-ver-configuracion',
        ]);
        $viewerRole->permissions()->sync([$viewPermission->id]);

        $user = User::factory()->create(['role_id' => $viewerRole->id]);
        $setting = Setting::where('key', 'phone')->firstOrFail();

        $this->actingAs($user)
            ->get(route('configuration.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', false)
                ->where('auth.permissions.configuracion.view', true)
                ->where('auth.permissions.configuracion.manage', false)
            );

        $this->actingAs($user)
            ->put(route('configuration.update', $setting), ['value' => '+504 0000-0000'])
            ->assertForbidden();
    }
}
