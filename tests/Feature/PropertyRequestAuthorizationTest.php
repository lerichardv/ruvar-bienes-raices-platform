<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\FollowUpChannel;
use App\Enums\PropertyRequestStatus;
use App\Models\PropertyRequest;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PropertyRequestAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_guest_is_redirected_to_login_from_dashboard_property_requests(): void
    {
        $this->get(route('dashboard.property-requests.index'))
            ->assertRedirect(route('login'));
    }

    public function test_user_without_solicitudes_permission_is_forbidden(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Solicitudes',
            'slug' => 'sin-acceso-solicitudes',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $propertyRequest = PropertyRequest::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard.property-requests.index'))
            ->assertForbidden();

        $this->actingAs($user)
            ->patch(route('dashboard.property-requests.update', $propertyRequest), [
                'status' => PropertyRequestStatus::Contacted->value,
            ])
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('dashboard.property-requests.follow-ups.store', $propertyRequest), [
                'channel' => FollowUpChannel::Call->value,
                'notes' => 'Intento sin permiso',
            ])
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('dashboard.property-requests.email.store', $propertyRequest), [
                'subject' => 'Seguimiento',
                'body' => 'Contenido de prueba',
            ])
            ->assertForbidden();

        $this->actingAs($user)
            ->delete(route('dashboard.property-requests.destroy', $propertyRequest))
            ->assertForbidden();
    }

    public function test_view_only_user_can_read_requests_but_cannot_mutate_or_email(): void
    {
        $asesor = User::where('email', 'sofia.martinez@ruvar.com')->firstOrFail();
        $propertyRequest = PropertyRequest::factory()->create();

        $this->actingAs($asesor)
            ->get(route('dashboard.property-requests.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/property-requests/index')
                ->where('can.manage', false)
                ->where('auth.permissions.solicitudes.view', true)
                ->where('auth.permissions.solicitudes.manage', false)
            );

        $this->actingAs($asesor)
            ->patch(route('dashboard.property-requests.update', $propertyRequest), [
                'status' => PropertyRequestStatus::Contacted->value,
            ])
            ->assertForbidden();

        $this->actingAs($asesor)
            ->post(route('dashboard.property-requests.follow-ups.store', $propertyRequest), [
                'channel' => FollowUpChannel::Call->value,
                'notes' => 'Intento sin permiso',
            ])
            ->assertForbidden();

        $this->actingAs($asesor)
            ->post(route('dashboard.property-requests.email.store', $propertyRequest), [
                'subject' => 'Seguimiento',
                'body' => 'Contenido de prueba',
            ])
            ->assertForbidden();

        $this->actingAs($asesor)
            ->delete(route('dashboard.property-requests.destroy', $propertyRequest))
            ->assertForbidden();
    }

    public function test_agent_with_manage_permission_can_manage_requests(): void
    {
        Mail::fake();

        $agente = User::where('email', 'carlos.ramirez@ruvar.com')->firstOrFail();
        $propertyRequest = PropertyRequest::factory()->create();

        $this->actingAs($agente)
            ->get(route('dashboard.property-requests.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', true)
                ->where('auth.permissions.solicitudes.view', true)
                ->where('auth.permissions.solicitudes.manage', true)
            );

        $this->actingAs($agente)
            ->patch(route('dashboard.property-requests.update', $propertyRequest), [
                'status' => PropertyRequestStatus::InFollowUp->value,
                'assigned_to' => $agente->id,
            ])
            ->assertRedirect();

        $this->actingAs($agente)
            ->delete(route('dashboard.property-requests.destroy', $propertyRequest))
            ->assertRedirect();

        $this->assertSoftDeleted('property_requests', ['id' => $propertyRequest->id]);
    }
}
