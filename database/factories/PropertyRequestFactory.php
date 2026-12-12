<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\PropertyListingType;
use App\Enums\PropertyRequestStatus;
use App\Enums\PropertySubmissionType;
use App\Models\PropertyRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PropertyRequest>
 */
class PropertyRequestFactory extends Factory
{
    protected $model = PropertyRequest::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'property_type' => fake()->randomElement(PropertySubmissionType::cases()),
            'listing_type' => fake()->randomElement(PropertyListingType::cases()),
            'name' => fake()->name(),
            'phone' => '+504 '.fake()->numerify('9###-####'),
            'email' => fake()->safeEmail(),
            'location' => fake()->randomElement([
                'Lomas del Guijarro, Tegucigalpa',
                'Colonia Palmira, Tegucigalpa',
                'El Hatillo, Francisco Morazán',
                'Colonia Trejo, San Pedro Sula',
                'Valle de Ángeles, Francisco Morazán',
            ]),
            'message' => fake()->optional(0.75)->paragraph(),
            'status' => PropertyRequestStatus::New,
            'assigned_to' => null,
            'last_contacted_at' => null,
            'next_follow_up_at' => null,
            'updated_by' => null,
        ];
    }

    /**
     * Indicate that the request has been contacted.
     */
    public function contacted(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => PropertyRequestStatus::Contacted,
            'last_contacted_at' => now()->subHours(3),
        ]);
    }

    /**
     * Indicate that the request is currently in follow-up.
     */
    public function inFollowUp(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => PropertyRequestStatus::InFollowUp,
            'last_contacted_at' => now()->subDay(),
            'next_follow_up_at' => now()->addDays(2),
        ]);
    }
}
