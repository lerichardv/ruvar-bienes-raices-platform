<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Bank;
use App\Models\FinancialCalculation;
use App\Models\Property;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FinancialCalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_calculator_renders_active_banks_and_active_sale_properties_only(): void
    {
        Bank::factory()->create(['name' => 'Banco Activo', 'annual_interest_rate' => 9.5, 'is_active' => true]);
        Bank::factory()->inactive()->create(['name' => 'Banco Inactivo']);

        $saleProperty = Property::factory()->create([
            'name' => 'Casa En Venta Activa',
            'slug' => 'casa-en-venta-activa',
            'listing_type' => PropertyListingType::Sale,
            'is_active' => true,
        ]);
        Property::factory()->create([
            'name' => 'Apartamento En Alquiler',
            'listing_type' => PropertyListingType::Rent,
            'is_active' => true,
        ]);
        Property::factory()->create([
            'name' => 'Casa Inactiva',
            'listing_type' => PropertyListingType::Sale,
            'is_active' => false,
        ]);

        $response = $this->get(route('calculator.index', ['propiedad' => $saleProperty->slug]));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('calculator/index')
                ->has('banks', 1)
                ->where('banks.0.name', 'Banco Activo')
                ->has('properties', 1)
                ->where('properties.0.name', 'Casa En Venta Activa')
                ->where('initialPropertySlug', 'casa-en-venta-activa')
            );
    }

    public function test_visitor_can_save_calculation_with_selected_property_and_bank(): void
    {
        $bank = Bank::factory()->create([
            'name' => 'BAC Credomatic',
            'annual_interest_rate' => 10.0,
            'is_active' => true,
        ]);

        $property = Property::factory()->create([
            'name' => 'Residencia Lomas',
            'listing_type' => PropertyListingType::Sale,
            'currency' => PropertyCurrency::Usd,
            'price' => 200000,
            'is_active' => true,
        ]);

        $response = $this->from(route('calculator.index'))
            ->post(route('calculator.store'), [
                'property_id' => $property->id,
                'currency' => PropertyCurrency::Usd->value,
                'property_price' => 200000,
                'down_payment_percent' => 20,
                'bank_id' => $bank->id,
                'is_custom_rate' => false,
                // Attempted tampered rate should be overridden by authoritative bank rate
                'annual_interest_rate' => 1.0,
                'term_years' => 20,
            ]);

        $response->assertRedirect(route('calculator.index'));

        $calculation = FinancialCalculation::query()->firstOrFail();

        $this->assertSame($property->id, $calculation->property_id);
        $this->assertSame('Residencia Lomas', $calculation->property_name_snapshot);
        $this->assertSame($bank->id, $calculation->bank_id);
        $this->assertSame('BAC Credomatic', $calculation->bank_name_snapshot);
        $this->assertFalse($calculation->is_custom_rate);
        $this->assertSame(10.0, $calculation->annual_interest_rate);
        $this->assertSame(1544.03, $calculation->monthly_payment);
        $this->assertNotNull($calculation->session_id);
    }

    public function test_visitor_can_save_calculation_with_manual_price_and_custom_rate(): void
    {
        $response = $this->from(route('calculator.index'))
            ->post(route('calculator.store'), [
                'property_id' => null,
                'currency' => PropertyCurrency::Hnl->value,
                'property_price' => 3500000,
                'down_payment_percent' => 15,
                'bank_id' => null,
                'is_custom_rate' => true,
                'annual_interest_rate' => 8.5,
                'term_years' => 25,
            ]);

        $response->assertRedirect(route('calculator.index'));

        $calculation = FinancialCalculation::query()->firstOrFail();

        $this->assertNull($calculation->property_id);
        $this->assertNull($calculation->property_name_snapshot);
        $this->assertNull($calculation->bank_id);
        $this->assertSame('Tasa personalizada', $calculation->bank_name_snapshot);
        $this->assertTrue($calculation->is_custom_rate);
        $this->assertSame(PropertyCurrency::Hnl, $calculation->currency);
        $this->assertSame(8.5, $calculation->annual_interest_rate);
        $this->assertGreaterThan(0, $calculation->monthly_payment);
    }

    public function test_calculation_validates_inputs(): void
    {
        $response = $this->post(route('calculator.store'), [
            'currency' => 'EUR',
            'property_price' => 50,
            'down_payment_percent' => 99,
            'is_custom_rate' => true,
            'annual_interest_rate' => 120,
            'term_years' => 80,
        ]);

        $response->assertSessionHasErrors([
            'currency',
            'property_price',
            'down_payment_percent',
            'annual_interest_rate',
            'term_years',
        ]);

        $this->assertDatabaseCount('financial_calculations', 0);
    }
}
