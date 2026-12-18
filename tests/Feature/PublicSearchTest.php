<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Project;
use App\Models\Property;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_search_page_renders_only_active_non_deleted_properties_and_projects(): void
    {
        $activeProject = Project::factory()->create([
            'name' => 'Torre Avalon',
            'location' => 'Lomas del Guijarro, Tegucigalpa',
            'is_active' => true,
        ]);
        Project::factory()->create([
            'name' => 'Proyecto Inactivo',
            'is_active' => false,
        ]);
        $archivedProject = Project::factory()->create([
            'name' => 'Proyecto Archivado',
            'is_active' => true,
        ]);
        $archivedProject->delete();

        Property::factory()->create([
            'name' => 'Residencia Activa',
            'address' => 'Colonia Palmira',
            'project_id' => $activeProject->id,
            'is_active' => true,
        ]);
        Property::factory()->create([
            'name' => 'Residencia Inactiva',
            'is_active' => false,
        ]);
        $archivedProperty = Property::factory()->create([
            'name' => 'Residencia Archivada',
            'is_active' => true,
        ]);
        $archivedProperty->delete();

        $response = $this->get(route('public.search'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->has('projects', 1)
            ->where('projects.0.name', 'Torre Avalon')
            ->has('properties', 1)
            ->where('properties.0.name', 'Residencia Activa')
            ->where('counts.total', 2)
            ->where('counts.properties', 1)
            ->where('counts.projects', 1)
            ->has('locationSuggestions', 2)
        );
    }

    public function test_search_matches_accent_insensitively_and_ranks_exact_location_matches_first(): void
    {
        Property::factory()->create([
            'name' => 'Casa con Jardín Amplio',
            'address' => 'Colonia Miraflores',
            'description' => 'Hermosa casa cerca de Lomas del Guijarro',
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Villa Exclusiva',
            'address' => 'Lomas del Guijarro, Tegucigalpa',
            'description' => 'Propiedad residencial moderna',
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Apartamento Ejecutivo',
            'address' => 'San Pedro Sula',
            'description' => 'Torre céntrica',
            'is_active' => true,
        ]);

        Project::factory()->create([
            'name' => 'Residencial Lomas',
            'location' => 'Lomas del Guijarro',
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', ['q' => 'Lómas del Guijárro']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->has('properties', 2)
            ->where('properties.0.name', 'Villa Exclusiva')
            ->where('properties.1.name', 'Casa con Jardín Amplio')
            ->has('projects', 1)
            ->where('projects.0.name', 'Residencial Lomas')
        );
    }

    public function test_search_filters_by_listing_type_and_related_projects(): void
    {
        $saleProject = Project::factory()->create(['name' => 'Proyecto Venta', 'is_active' => true]);
        $rentProject = Project::factory()->create(['name' => 'Proyecto Alquiler', 'is_active' => true]);

        Property::factory()->create([
            'name' => 'Casa en Venta',
            'listing_type' => PropertyListingType::Sale,
            'project_id' => $saleProject->id,
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Apartamento en Alquiler',
            'listing_type' => PropertyListingType::Rent,
            'project_id' => $rentProject->id,
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', ['type' => 'rent']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->has('properties', 1)
            ->where('properties.0.name', 'Apartamento en Alquiler')
            ->has('projects', 1)
            ->where('projects.0.name', 'Proyecto Alquiler')
        );
    }

    public function test_search_filters_by_budget_and_currency_respecting_deal_price(): void
    {
        Property::factory()->create([
            'name' => 'Villa con Oferta',
            'price' => 550000.00,
            'has_deal' => true,
            'deal_price' => 450000.00,
            'currency' => PropertyCurrency::Usd,
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Residencia Cara',
            'price' => 800000.00,
            'has_deal' => false,
            'deal_price' => null,
            'currency' => PropertyCurrency::Usd,
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Casa en Lempiras',
            'price' => 450000.00,
            'has_deal' => false,
            'deal_price' => null,
            'currency' => PropertyCurrency::Hnl,
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', [
            'currency' => 'USD',
            'min_price' => 300000,
            'max_price' => 500000,
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->has('properties', 1)
            ->where('properties.0.name', 'Villa con Oferta')
            ->where('filters.currency', 'USD')
            ->where('filters.min_price', 300000)
            ->where('filters.max_price', 500000)
        );
    }

    public function test_exclusive_toggle_filters_to_projects_and_project_linked_properties_only(): void
    {
        $project = Project::factory()->create([
            'name' => 'Villas del Pinar',
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Unidad en Proyecto',
            'project_id' => $project->id,
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Casa Independiente',
            'project_id' => null,
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', ['exclusive' => 1]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->where('filters.exclusive', true)
            ->has('projects', 1)
            ->where('projects.0.name', 'Villas del Pinar')
            ->has('properties', 1)
            ->where('properties.0.name', 'Unidad en Proyecto')
        );
    }

    public function test_search_sanitizes_malformed_and_inverted_query_parameters_gracefully(): void
    {
        Property::factory()->create([
            'name' => 'Casa Media',
            'price' => 300000.00,
            'currency' => PropertyCurrency::Usd,
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', [
            'type' => 'invalid-type',
            'currency' => 'EUR',
            'min_price' => 500000,
            'max_price' => 200000,
            'bedrooms' => 'abc',
            'scope' => 'unknown',
            'sort' => 'price_asc',
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->where('filters.type', 'all')
            ->where('filters.currency', 'all')
            ->where('filters.min_price', 200000)
            ->where('filters.max_price', 500000)
            ->where('filters.bedrooms', null)
            ->where('filters.scope', 'all')
            ->where('filters.sort', 'price_asc')
            ->has('properties', 1)
            ->where('properties.0.name', 'Casa Media')
        );
    }

    public function test_zero_result_search_returns_related_fallback_suggestions(): void
    {
        Project::factory()->create([
            'name' => 'Torre Mirador',
            'location' => 'Colonia Palmira',
            'is_active' => true,
        ]);

        Property::factory()->create([
            'name' => 'Casa Contemporánea',
            'address' => 'El Hatillo',
            'price' => 250000.00,
            'currency' => PropertyCurrency::Usd,
            'is_active' => true,
        ]);

        $response = $this->get(route('public.search', [
            'q' => 'Zona Inexistente XYZ',
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('search/index')
            ->where('counts.total', 0)
            ->has('properties', 0)
            ->has('projects', 0)
            ->has('relatedProperties', 1)
            ->has('relatedProjects', 1)
        );
    }

    public function test_home_page_exposes_location_suggestions_for_hero_search_bar(): void
    {
        Project::factory()->create([
            'location' => 'El Hatillo, Tegucigalpa',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'address' => 'Las Colinas, Tegucigalpa',
            'is_active' => true,
        ]);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->has('locationSuggestions', 2)
        );
    }

    public function test_it_filters_by_honduras_cities_such_as_comayagua_and_san_pedro_sula(): void
    {
        Property::factory()->create([
            'name' => 'Casa Colonial Centro',
            'city' => 'Comayagua',
            'address' => 'Barrio Arriba, Comayagua',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'name' => 'Torre Corporativa Norte',
            'city' => 'San Pedro Sula',
            'address' => 'Colonia Trejo, San Pedro Sula',
            'is_active' => true,
        ]);

        $this->get(route('public.search', ['q' => 'Comayagua']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa Colonial Centro')
            );

        $this->get(route('public.search', ['q' => 'San Pedro Sula']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Torre Corporativa Norte')
            );
    }

    public function test_it_filters_by_local_property_type(): void
    {
        Property::factory()->create([
            'name' => 'Casa Residencial',
            'is_active' => true,
        ]);
        Property::factory()->local()->create([
            'name' => 'Local Comercial Plaza',
            'is_active' => true,
        ]);
        Project::factory()->create([
            'name' => 'Proyecto Residencial',
            'is_active' => true,
        ]);

        $this->get(route('public.search', ['type' => 'local']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Local Comercial Plaza')
                ->has('projects', 0)
            );
    }

    public function test_it_filters_by_property_type_and_listing_type_toggle(): void
    {
        Property::factory()->forSale()->create([
            'name' => 'Casa en Venta',
            'is_active' => true,
        ]);
        Property::factory()->forRent()->create([
            'name' => 'Casa en Alquiler',
            'is_active' => true,
        ]);
        Property::factory()->local()->forSale()->create([
            'name' => 'Local en Venta',
            'is_active' => true,
        ]);

        $this->get(route('public.search', ['type' => 'property', 'listing_type' => 'sale']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa en Venta')
            );

        $this->get(route('public.search', ['type' => 'property', 'listing_type' => 'rent']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa en Alquiler')
            );
    }

    public function test_it_filters_properties_and_projects_by_explicit_city_column(): void
    {
        Property::factory()->create([
            'name' => 'Casa en Tegucigalpa',
            'city' => 'Tegucigalpa',
            'address' => 'Lomas del Guijarro',
            'is_active' => true,
        ]);
        Property::factory()->create([
            'name' => 'Casa en Comayagua',
            'city' => 'Comayagua',
            'address' => 'Bulevar Tegucigalpa, Comayagua',
            'is_active' => true,
        ]);
        Project::factory()->create([
            'name' => 'Proyecto Capital',
            'city' => 'Tegucigalpa',
            'location' => 'El Hatillo',
            'is_active' => true,
        ]);
        Project::factory()->create([
            'name' => 'Proyecto Valle',
            'city' => 'Comayagua',
            'location' => 'Salida a Tegucigalpa',
            'is_active' => true,
        ]);

        $this->get(route('public.search', ['q' => 'Tegucigalpa']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa en Tegucigalpa')
                ->has('projects', 1)
                ->where('projects.0.name', 'Proyecto Capital')
            );
    }
}
