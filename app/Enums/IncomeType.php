<?php

declare(strict_types=1);

namespace App\Enums;

enum IncomeType: string
{
    case Job = 'job';
    case Independent = 'independent';

    /**
     * Get the human-readable Spanish label for the income type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Job => 'Empleado / Asalariado',
            self::Independent => 'Independiente / Negocio propio',
        };
    }
}
