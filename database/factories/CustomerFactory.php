<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\IncomeType;
use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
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
            'dni' => fake()->unique()->numerify('0801########'),
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'phone' => fake()->numerify('+504 9###-####'),
            'city' => fake()->randomElement(['Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Comayagua']),
            'income_type' => $incomeType,
            'income_value' => fake()->randomFloat(2, 18000, 120000),
            'employment_tenure' => $incomeType === IncomeType::Job ? fake()->randomElement(['1 año', '3 años', '5 años']) : null,
        ];
    }
}
