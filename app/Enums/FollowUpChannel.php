<?php

declare(strict_types=1);

namespace App\Enums;

enum FollowUpChannel: string
{
    case Note = 'note';
    case Call = 'call';
    case WhatsApp = 'whatsapp';
    case Email = 'email';
    case Meeting = 'meeting';

    /**
     * Get the human-readable Spanish label for the follow-up channel.
     */
    public function label(): string
    {
        return match ($this) {
            self::Note => 'Nota Interna',
            self::Call => 'Llamada',
            self::WhatsApp => 'WhatsApp',
            self::Email => 'Correo Electrónico',
            self::Meeting => 'Visita / Reunión',
        };
    }

    /**
     * Determine whether this channel represents a direct outbound contact with the customer.
     */
    public function isCustomerContact(): bool
    {
        return $this !== self::Note;
    }
}
