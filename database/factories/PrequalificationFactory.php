<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\IncomeType;
use App\Enums\PrequalificationStatus;
use App\Models\Customer;
use App\Models\Prequalification;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Prequalification>
 */
class PrequalificationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $incomeType = fake()->randomElement(IncomeType::cases());

        return [
            'customer_id' => Customer::factory(),
            'property_id' => null,
            'project_id' => null,
            'city' => fake()->randomElement(['Tegucigalpa', 'San Pedro Sula', 'La Ceiba']),
            'income_type' => $incomeType,
            'income_value' => fake()->randomFloat(2, 18000, 120000),
            'employment_tenure' => $incomeType === IncomeType::Job ? '2 años' : null,
            'status' => PrequalificationStatus::Pending,
            'admin_response' => null,
            'responded_at' => null,
            'responded_by' => null,
            'assigned_to' => null,
        ];
    }
}
