<?php

declare(strict_types=1);

namespace App\Enums;

enum PrequalificationStatus: string
{
    case Pending = 'pending';
    case InReview = 'in_review';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Closed = 'closed';

    /**
     * Get the human-readable Spanish label for the prequalification status.
     */
    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pendiente',
            self::InReview => 'En Revisión',
            self::Approved => 'Precalificado',
            self::Rejected => 'No Precalificado',
            self::Closed => 'Cerrada',
        };
    }
}
