<?php

declare(strict_types=1);

namespace App\Support;

use App\Enums\SettingType;
use App\Models\Setting;

final class SettingPresenter
{
    /**
     * Format a Setting model for the configuration dashboard.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Setting $setting): array
    {
        $resolvedValue = $setting->resolvedValue();
        $formattedObjectValue = $setting->type === SettingType::Object && is_array($resolvedValue)
            ? (string) json_encode($resolvedValue, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : null;

        return [
            'id' => $setting->id,
            'key' => $setting->key,
            'label' => $setting->label,
            'description' => $setting->description,
            'group' => $setting->group,
            'type' => $setting->type->value,
            'type_label' => $setting->type->label(),
            'value' => $setting->value,
            'resolved_value' => $resolvedValue,
            'formatted_object_value' => $formattedObjectValue,
            'file_url' => $setting->file_url,
            'original_name' => $setting->original_name,
            'meta' => $setting->meta ?? [],
            'sort_order' => $setting->sort_order,
            'updated_at' => $setting->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }
}
