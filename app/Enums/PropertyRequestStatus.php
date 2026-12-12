<?php

declare(strict_types=1);

namespace App\Enums;

enum PropertyRequestStatus: string
{
    case New = 'new';
    case Contacted = 'contacted';
    case InFollowUp = 'in_follow_up';
    case Qualified = 'qualified';
    case Closed = 'closed';

    /**
     * Get the human-readable Spanish label for the request status.
     */
    public function label(): string
    {
        return match ($this) {
            self::New => 'Nueva',
            self::Contacted => 'Contactado',
            self::InFollowUp => 'En Seguimiento',
            self::Qualified => 'Captada',
            self::Closed => 'Cerrada',
        };
    }
}
