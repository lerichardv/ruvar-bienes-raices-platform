<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\PropertyCurrency;
use App\Models\FinancialCalculation;
use App\Support\MortgageCalculator;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FinancialCalculation>
 */
class FinancialCalculationFactory extends Factory
{
    protected $model = FinancialCalculation::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $price = fake()->randomFloat(2, 85000, 450000);
        $downPct = fake()->randomElement([10.0, 15.0, 20.0, 25.0]);
        $rate = fake()->randomFloat(2, 7.5, 12.5);
        $years = fake()->randomElement([15, 20, 25, 30]);
        $result = MortgageCalculator::calculate($price, $downPct, $rate, $years);

        return [
            'property_id' => null,
            'property_name_snapshot' => null,
            'bank_id' => null,
            'bank_name_snapshot' => 'Tasa personalizada',
            'is_custom_rate' => true,
            'currency' => PropertyCurrency::Usd,
            'property_price' => $result['property_price'],
            'down_payment_percent' => $result['down_payment_percent'],
            'down_payment_amount' => $result['down_payment_amount'],
            'loan_amount' => $result['loan_amount'],
            'annual_interest_rate' => $result['annual_interest_rate'],
            'term_years' => $result['term_years'],
            'monthly_payment' => $result['monthly_payment'],
            'total_payment' => $result['total_payment'],
            'total_interest' => $result['total_interest'],
            'user_id' => null,
            'session_id' => null,
            'ip_address' => '127.0.0.1',
        ];
    }
}
