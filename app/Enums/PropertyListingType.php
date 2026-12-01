<?php

declare(strict_types=1);

namespace App\Enums;

enum PropertyListingType: string
{
    case Sale = 'sale';
    case Rent = 'rent';

    /**
     * Get the human-readable Spanish label for the listing type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Sale => 'En Venta',
            self::Rent => 'En Alquiler',
        };
    }
}
