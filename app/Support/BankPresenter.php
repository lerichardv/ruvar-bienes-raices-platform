<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Bank;

final class BankPresenter
{
    /**
     * Format a Bank model for dashboard management and public financial calculator views.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Bank $bank): array
    {
        return [
            'id' => $bank->id,
            'name' => $bank->name,
            'slug' => $bank->slug,
            'logo_url' => $bank->logo_url,
            'annual_interest_rate' => (float) $bank->annual_interest_rate,
            'min_down_payment_percent' => (float) $bank->min_down_payment_percent,
            'default_term_years' => (int) $bank->default_term_years,
            'max_term_years' => (int) $bank->max_term_years,
            'notes' => $bank->notes,
            'sort_order' => (int) $bank->sort_order,
            'is_active' => $bank->is_active,
            'calculations_count' => $bank->calculations_count ?? 0,
            'created_at' => $bank->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $bank->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }
}
