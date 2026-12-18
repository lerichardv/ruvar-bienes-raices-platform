<?php

declare(strict_types=1);

namespace App\Enums;

enum PropertyType: string
{
    case Property = 'property';
    case Local = 'local';

    /**
     * Get the human-readable Spanish label for administrative views.
     */
    public function label(): string
    {
        return match ($this) {
            self::Property => 'Propiedad',
            self::Local => 'Local',
        };
    }
}
