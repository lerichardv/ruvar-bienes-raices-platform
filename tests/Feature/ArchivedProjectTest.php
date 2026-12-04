<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ArchivedProjectTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_archived_projects_screen_displays_only_soft_deleted_projects(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        Project::factory()->create(['name' => 'Proyecto Activo']);
        Project::factory()->archived()->create(['name' => 'Proyecto Archivado']);

        $response = $this->actingAs($admin)->get(route('projects.archived'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/projects/archived')
            ->has('projects', 1)
            ->where('projects.0.name', 'Proyecto Archivado')
        );
    }

    public function test_archived_project_can_be_restored(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->archived()->create();

        $response = $this->actingAs($admin)->post(route('projects.restore', $project));

        $response->assertRedirect(route('projects.archived'));
        $this->assertNotSoftDeleted('projects', ['id' => $project->id]);
    }

    public function test_archived_project_can_be_permanently_deleted_and_unassigns_properties(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $project = Project::factory()->archived()->create();
        $property = Property::factory()->create(['project_id' => $project->id]);

        $storedPath = UploadedFile::fake()->image('archived.jpg')->store("projects/{$project->id}", 'public');
        $image = $project->images()->create([
            'disk' => 'public',
            'path' => (string) $storedPath,
            'original_name' => 'archived.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $response = $this->actingAs($admin)->delete(route('projects.force-destroy', $project));

        $response->assertRedirect(route('projects.archived'));
        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
        $this->assertDatabaseMissing('project_images', ['id' => $image->id]);
        $this->assertNull($property->fresh()?->project_id);
        $this->assertSame($project->name, $property->fresh()?->deleted_project_name);
        Storage::disk('public')->assertMissing((string) $storedPath);
    }
}
