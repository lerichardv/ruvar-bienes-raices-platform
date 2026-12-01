<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Property;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PropertyAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_user_without_properties_permission_is_forbidden_from_all_property_routes(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Propiedades',
            'slug' => 'sin-acceso-propiedades',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $property = Property::factory()->create();
        $archivedProperty = Property::factory()->archived()->create();

        $this->actingAs($user)->get(route('properties.index'))->assertForbidden();
        $this->actingAs($user)->get(route('properties.archived'))->assertForbidden();
        $this->actingAs($user)->post(route('properties.store'), $this->validPayload())->assertForbidden();
        $this->actingAs($user)->put(route('properties.update', $property), $this->validPayload())->assertForbidden();
        $this->actingAs($user)->patch(route('properties.assign-project', $property), ['project_id' => null])->assertForbidden();
        $this->actingAs($user)->patch(route('properties.toggle-status', $property))->assertForbidden();
        $this->actingAs($user)->delete(route('properties.destroy', $property))->assertForbidden();
        $this->actingAs($user)->post(route('properties.restore', $archivedProperty))->assertForbidden();
        $this->actingAs($user)->delete(route('properties.force-destroy', $archivedProperty))->assertForbidden();
    }

    public function test_user_with_view_only_permission_can_read_properties_but_cannot_mutate(): void
    {
        $asesor = User::where('email', 'sofia.martinez@ruvar.com')->firstOrFail();
        $property = Property::factory()->create();
        $archivedProperty = Property::factory()->archived()->create();

        $this->actingAs($asesor)
            ->get(route('properties.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', false)
                ->where('auth.permissions.propiedades.view', true)
                ->where('auth.permissions.propiedades.manage', false)
            );

        $this->actingAs($asesor)
            ->get(route('properties.archived'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('can.manage', false));

        $this->actingAs($asesor)->post(route('properties.store'), $this->validPayload())->assertForbidden();
        $this->actingAs($asesor)->put(route('properties.update', $property), $this->validPayload())->assertForbidden();
        $this->actingAs($asesor)->patch(route('properties.assign-project', $property), ['project_id' => null])->assertForbidden();
        $this->actingAs($asesor)->patch(route('properties.toggle-status', $property))->assertForbidden();
        $this->actingAs($asesor)->delete(route('properties.destroy', $property))->assertForbidden();
        $this->actingAs($asesor)->post(route('properties.restore', $archivedProperty))->assertForbidden();
        $this->actingAs($asesor)->delete(route('properties.force-destroy', $archivedProperty))->assertForbidden();
    }

    public function test_user_with_manage_permission_can_view_and_manage_properties(): void
    {
        $agente = User::where('email', 'carlos.ramirez@ruvar.com')->firstOrFail();

        $this->actingAs($agente)
            ->get(route('properties.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.manage', true)
                ->where('auth.permissions.propiedades.view', true)
                ->where('auth.permissions.propiedades.manage', true)
            );

        $this->actingAs($agente)
            ->post(route('properties.store'), $this->validPayload())
            ->assertRedirect(route('properties.index'));

        $property = Property::where('name', 'Propiedad Permitida')->firstOrFail();

        $this->actingAs($agente)
            ->delete(route('properties.destroy', $property))
            ->assertRedirect(route('properties.index'));
        $this->assertSoftDeleted('properties', ['id' => $property->id]);

        $this->actingAs($agente)
            ->post(route('properties.restore', $property))
            ->assertRedirect(route('properties.archived'));
        $this->assertNotSoftDeleted('properties', ['id' => $property->id]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validPayload(): array
    {
        return [
            'name' => 'Propiedad Permitida',
            'listing_type' => PropertyListingType::Sale->value,
            'price' => '250000',
            'currency' => PropertyCurrency::Usd->value,
            'area_source_unit' => 'v2',
            'area_v2' => '400',
            'bedrooms' => 3,
            'bathrooms' => 2.0,
            'floors' => 1,
            'garage_capacity' => 2,
            'is_active' => true,
            'amenities' => [],
        ];
    }
}
