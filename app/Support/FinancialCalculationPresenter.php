<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\FinancialCalculation;

final class FinancialCalculationPresenter
{
    /**
     * Format a FinancialCalculation record for public session history and dashboard reporting.
     *
     * @return array<string, mixed>
     */
    public static function toArray(FinancialCalculation $calculation): array
    {
        $property = $calculation->relationLoaded('property') ? $calculation->property : null;
        $bank = $calculation->relationLoaded('bank') ? $calculation->bank : null;
        $user = $calculation->relationLoaded('user') ? $calculation->user : null;

        return [
            'id' => $calculation->id,
            'property_id' => $calculation->property_id,
            'property_name' => $property !== null ? $property->name : $calculation->property_name_snapshot,
            'property_slug' => $property?->slug,
            'bank_id' => $calculation->bank_id,
            'bank_name' => $calculation->is_custom_rate
                ? 'Tasa personalizada'
                : ($bank !== null ? $bank->name : ($calculation->bank_name_snapshot ?? 'Tasa personalizada')),
            'is_custom_rate' => $calculation->is_custom_rate,
            'currency' => $calculation->currency->value,
            'currency_symbol' => $calculation->currency->symbol(),
            'property_price' => (float) $calculation->property_price,
            'down_payment_percent' => (float) $calculation->down_payment_percent,
            'down_payment_amount' => (float) $calculation->down_payment_amount,
            'loan_amount' => (float) $calculation->loan_amount,
            'annual_interest_rate' => (float) $calculation->annual_interest_rate,
            'term_years' => (int) $calculation->term_years,
            'monthly_payment' => (float) $calculation->monthly_payment,
            'total_payment' => (float) $calculation->total_payment,
            'total_interest' => (float) $calculation->total_interest,
            'user_name' => $user?->name,
            'created_at' => $calculation->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'created_at_human' => $calculation->created_at?->diffForHumans() ?? 'Reciente',
        ];
    }
}
