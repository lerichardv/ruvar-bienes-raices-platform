<?php

declare(strict_types=1);

namespace App\Enums;

enum PropertyCurrency: string
{
    case Usd = 'USD';
    case Hnl = 'HNL';

    /**
     * Get the currency symbol.
     */
    public function symbol(): string
    {
        return match ($this) {
            self::Usd => '$',
            self::Hnl => 'L',
        };
    }

    /**
     * Get the human-readable currency label.
     */
    public function label(): string
    {
        return match ($this) {
            self::Usd => 'Dólares (USD)',
            self::Hnl => 'Lempiras (HNL)',
        };
    }
}
