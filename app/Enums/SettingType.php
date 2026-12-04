<?php

declare(strict_types=1);

namespace App\Enums;

enum SettingType: string
{
    case String = 'string';
    case Integer = 'int';
    case Text = 'text';
    case Boolean = 'boolean';
    case Object = 'object';
    case Image = 'image';
    case File = 'file';

    /**
     * Get the human-readable label for the setting UI type.
     */
    public function label(): string
    {
        return match ($this) {
            self::String => 'Texto',
            self::Integer => 'Entero',
            self::Text => 'Texto Largo',
            self::Boolean => 'Interruptor',
            self::Object => 'Objeto JSON',
            self::Image => 'Imagen',
            self::File => 'Archivo',
        };
    }
}
