<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ArchivedPropertyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_archived_properties_screen_displays_only_soft_deleted_properties(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        Property::factory()->create(['name' => 'Propiedad Activa']);
        Property::factory()->archived()->create(['name' => 'Propiedad Archivada']);

        $response = $this->actingAs($admin)->get(route('properties.archived'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/properties/archived')
            ->has('properties', 1)
            ->where('properties.0.name', 'Propiedad Archivada')
        );
    }

    public function test_archived_property_can_be_restored(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->archived()->create();

        $response = $this->actingAs($admin)->post(route('properties.restore', $property));

        $response->assertRedirect(route('properties.archived'));
        $this->assertNotSoftDeleted('properties', ['id' => $property->id]);
    }

    public function test_archived_property_can_be_permanently_deleted_with_its_images(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $property = Property::factory()->archived()->create();

        $storedPath = UploadedFile::fake()->image('archived.jpg')->store("properties/{$property->id}", 'public');
        $image = $property->images()->create([
            'disk' => 'public',
            'path' => (string) $storedPath,
            'original_name' => 'archived.jpg',
            'sort_order' => 0,
            'is_cover' => true,
        ]);

        $response = $this->actingAs($admin)->delete(route('properties.force-destroy', $property));

        $response->assertRedirect(route('properties.archived'));
        $this->assertDatabaseMissing('properties', ['id' => $property->id]);
        $this->assertDatabaseMissing('property_images', ['id' => $image->id]);
        Storage::disk('public')->assertMissing((string) $storedPath);
    }
}
