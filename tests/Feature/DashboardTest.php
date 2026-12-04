<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_unverified_authenticated_users_can_visit_the_dashboard(): void
    {
        $user = User::factory()->unverified()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_all_dashboard_routes_use_dashboard_prefix_and_enforce_auth(): void
    {
        $this->assertStringEndsWith('/dashboard', route('dashboard'));
        $this->assertStringEndsWith('/dashboard/proyectos', route('projects.index'));
        $this->assertStringEndsWith('/dashboard/propiedades', route('properties.index'));
        $this->assertStringEndsWith('/dashboard/sliders', route('sliders.index'));
        $this->assertStringEndsWith('/dashboard/configuracion', route('configuration.index'));
        $this->assertStringEndsWith('/dashboard/usuarios', route('users.index'));
        $this->assertStringEndsWith('/dashboard/roles', route('roles.index'));

        $this->get('/dashboard/usuarios')->assertRedirect(route('login'));
        $this->get('/dashboard/roles')->assertRedirect(route('login'));

        $userWithoutPermissions = User::factory()->create();
        $this->actingAs($userWithoutPermissions)->get('/dashboard/usuarios')->assertForbidden();
        $this->actingAs($userWithoutPermissions)->get('/dashboard/roles')->assertForbidden();
    }
}
