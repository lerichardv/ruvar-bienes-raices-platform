<?php

declare(strict_types=1);

namespace App\Enums;

enum PropertySubmissionType: string
{
    case House = 'house';
    case Apartment = 'apartment';
    case Land = 'land';
    case Commercial = 'commercial';
    case Office = 'office';
    case Warehouse = 'warehouse';
    case Other = 'other';

    /**
     * Get the human-readable Spanish label for the property submission type.
     */
    public function label(): string
    {
        return match ($this) {
            self::House => 'Casa',
            self::Apartment => 'Apartamento',
            self::Land => 'Terreno / Lote',
            self::Commercial => 'Local Comercial',
            self::Office => 'Oficina',
            self::Warehouse => 'Bodega',
            self::Other => 'Otro',
        };
    }
}
