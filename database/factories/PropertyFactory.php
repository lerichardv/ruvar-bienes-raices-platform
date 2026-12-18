<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Models\Property;
use App\Support\PropertyAreaConverter;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Property>
 */
class PropertyFactory extends Factory
{
    protected $model = Property::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = 'Residencia '.fake()->streetName();
        $areaV2 = (float) fake()->numberBetween(250, 1800);
        $listingType = fake()->randomElement([PropertyListingType::Sale, PropertyListingType::Rent]);
        $currency = fake()->randomElement([PropertyCurrency::Usd, PropertyCurrency::Hnl]);

        return [
            'name' => Str::title($name),
            'address' => fake()->streetAddress().', '.fake()->city(),
            'city' => null,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 9999),
            'property_type' => PropertyType::Property,
            'short_description' => fake()->sentence(12),
            'description' => fake()->paragraph(2),
            'listing_type' => $listingType,
            'price' => $listingType === PropertyListingType::Sale
                ? ($currency === PropertyCurrency::Usd ? fake()->numberBetween(150000, 950000) : fake()->numberBetween(3500000, 22000000))
                : ($currency === PropertyCurrency::Usd ? fake()->numberBetween(900, 4500) : fake()->numberBetween(22000, 95000)),
            'currency' => $currency,
            'has_deal' => false,
            'deal_price' => null,
            'area_v2' => $areaV2,
            'area_m2' => PropertyAreaConverter::varasToMeters($areaV2),
            'construction_area_m2' => fake()->boolean(75) ? fake()->numberBetween(120, 650) : null,
            'bedrooms' => fake()->numberBetween(2, 6),
            'bathrooms' => fake()->randomElement([1.5, 2.0, 2.5, 3.0, 3.5, 4.5]),
            'floors' => fake()->numberBetween(1, 3),
            'garage_capacity' => fake()->numberBetween(1, 4),
            'amenities' => [
                ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                ['label' => 'Aire Acondicionado', 'icon' => 'Wind'],
                ['label' => 'Terraza', 'icon' => 'Sun'],
            ],
            'rental_rules' => $listingType === PropertyListingType::Rent
                ? [
                    ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                    ['label' => 'No se permiten mascotas', 'icon' => 'Ban'],
                ]
                : null,
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the property is listed for sale.
     */
    public function forSale(): static
    {
        return $this->state(fn (array $attributes): array => [
            'listing_type' => PropertyListingType::Sale,
            'rental_rules' => null,
        ]);
    }

    /**
     * Indicate that the property is listed for rent.
     */
    public function forRent(): static
    {
        return $this->state(fn (array $attributes): array => [
            'listing_type' => PropertyListingType::Rent,
            'rental_rules' => [
                ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                ['label' => 'Depósito equivalente a 1 mes', 'icon' => 'Receipt'],
            ],
        ]);
    }

    /**
     * Indicate that the property is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }

    /**
     * Indicate that the property is archived (soft-deleted).
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes): array => [
            'deleted_at' => now(),
        ]);
    }

    /**
     * Indicate that the property is a commercial local.
     */
    public function local(): static
    {
        return $this->state(fn (array $attributes): array => [
            'property_type' => PropertyType::Local,
        ]);
    }
}
