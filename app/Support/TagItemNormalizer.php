<?php

declare(strict_types=1);

namespace App\Support;

final class TagItemNormalizer
{
    /**
     * Normalize amenities or rental rules into a clean list of labeled items with optional Lucide icon names.
     *
     * @return list<array{label: string, icon: string|null}>
     */
    public static function normalize(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        $normalized = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $label = trim((string) ($item['label'] ?? ''));

            if ($label === '') {
                continue;
            }

            $rawIcon = $item['icon'] ?? null;
            $icon = is_string($rawIcon) && trim($rawIcon) !== '' ? trim($rawIcon) : null;

            $normalized[] = [
                'label' => $label,
                'icon' => $icon,
            ];
        }

        return $normalized;
    }
}
