<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Bank;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Bank>
 */
class BankFactory extends Factory
{
    protected $model = Bank::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = 'Banco '.fake()->unique()->company();

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 9999),
            'logo_path' => null,
            'logo_disk' => 'public',
            'annual_interest_rate' => fake()->randomFloat(2, 7.5, 13.5),
            'min_down_payment_percent' => fake()->randomElement([10.0, 15.0, 20.0]),
            'default_term_years' => 20,
            'max_term_years' => 30,
            'notes' => 'Tasa referencial sujeta a evaluación crediticia.',
            'sort_order' => 0,
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the bank is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }
}
