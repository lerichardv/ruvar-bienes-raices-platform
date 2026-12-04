<?php

declare(strict_types=1);

namespace App\Enums;

enum SlideActionType: string
{
    case Custom = 'custom';
    case Whatsapp = 'whatsapp';
    case Property = 'property';
    case Project = 'project';

    /**
     * Get the human-readable Spanish label for the CTA action type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Custom => 'URL / Ruta',
            self::Whatsapp => 'WhatsApp',
            self::Property => 'Propiedad',
            self::Project => 'Proyecto',
        };
    }
}
