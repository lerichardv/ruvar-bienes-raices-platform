<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_user_without_projects_permission_is_forbidden_from_all_project_routes(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Proyectos',
            'slug' => 'sin-acceso-proyectos',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $project = Project::factory()->create();
        $archivedProject = Project::factory()->archived()->create();

        $this->actingAs($user)->get(route('projects.index'))->assertForbidden();
        $this->actingAs($user)->get(route('projects.archived'))->assertForbidden();
        $this->actingAs($user)->post(route('projects.store'), $this->validPayload())->assertForbidden();
        $this->actingAs($user)->put(route('projects.update', $project), $this->validPayload())->assertForbidden();
        $this->actingAs($user)->patch(route('projects.sync-properties', $project), ['property_ids' => []])->assertForbidden();
        $this->actingAs($user)->patch(route('projects.toggle-status', $project))->assertForbidden();
        $this->actingAs($user)->delete(route('projects.destroy', $project))->assertForbidden();
        $this->actingAs($user)->post(route('projects.restore', $archivedProject))->assertForbidden();
        $this->actingAs($user)->delete(route('projects.force-destroy', $archivedProject))->assertForbidden();
    }

    public function test_user_with_view_only_permission_can_read_projects_but_cannot_mutate(): void
    {
        $asesor = User::where('email', 'sofia.martinez@ruvar.com')->firstOrFail();
        $project = Project::factory()->create();
        $archivedProject = Project::factory()->archived()->create();

        $this->actingAs($asesor)
            ->get(route('projects.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', false)
                ->where('auth.permissions.proyectos.view', true)
                ->where('auth.permissions.proyectos.manage', false)
            );

        $this->actingAs($asesor)->post(route('projects.store'), $this->validPayload())->assertForbidden();
        $this->actingAs($asesor)->put(route('projects.update', $project), $this->validPayload())->assertForbidden();
        $this->actingAs($asesor)->patch(route('projects.sync-properties', $project), ['property_ids' => []])->assertForbidden();
        $this->actingAs($asesor)->patch(route('projects.toggle-status', $project))->assertForbidden();
        $this->actingAs($asesor)->delete(route('projects.destroy', $project))->assertForbidden();
        $this->actingAs($asesor)->post(route('projects.restore', $archivedProject))->assertForbidden();
        $this->actingAs($asesor)->delete(route('projects.force-destroy', $archivedProject))->assertForbidden();
    }

    public function test_user_with_manage_permission_can_view_and_manage_projects(): void
    {
        $agente = User::where('email', 'carlos.ramirez@ruvar.com')->firstOrFail();

        $this->actingAs($agente)
            ->get(route('projects.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', true)
                ->where('auth.permissions.proyectos.view', true)
                ->where('auth.permissions.proyectos.manage', true)
            );

        $this->actingAs($agente)
            ->post(route('projects.store'), $this->validPayload())
            ->assertRedirect(route('projects.index'));

        $project = Project::where('name', 'Proyecto Permitido')->firstOrFail();

        $this->actingAs($agente)
            ->delete(route('projects.destroy', $project))
            ->assertRedirect(route('projects.index'));
        $this->assertSoftDeleted('projects', ['id' => $project->id]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validPayload(): array
    {
        return [
            'name' => 'Proyecto Permitido',
            'location' => 'Tegucigalpa, Honduras',
            'short_description' => 'Descripción corta del proyecto.',
            'description' => 'Descripción del proyecto.',
            'is_active' => true,
            'amenities' => [],
            'property_ids' => [],
        ];
    }
}
