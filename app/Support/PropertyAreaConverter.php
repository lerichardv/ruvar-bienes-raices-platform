<?php

declare(strict_types=1);

namespace App\Support;

use App\Enums\AreaUnit;

final class PropertyAreaConverter
{
    /**
     * Standard Central American / Honduran square vara conversion factor (1 v² = 0.698737 m²).
     */
    public const float SQUARE_METERS_PER_VARA = 0.698737;

    /**
     * Convert square varas (v²) to square meters (m²).
     */
    public static function varasToMeters(float $varas): float
    {
        return round($varas * self::SQUARE_METERS_PER_VARA, 2);
    }

    /**
     * Convert square meters (m²) to square varas (v²).
     */
    public static function metersToVaras(float $meters): float
    {
        return round($meters / self::SQUARE_METERS_PER_VARA, 2);
    }

    /**
     * Normalize both area measurements from the user's chosen source unit.
     *
     * @return array{area_v2: float, area_m2: float}
     */
    public static function normalize(AreaUnit $sourceUnit, ?float $areaV2, ?float $areaM2): array
    {
        if ($sourceUnit === AreaUnit::SquareVaras && $areaV2 !== null) {
            $normalizedV2 = round($areaV2, 2);

            return [
                'area_v2' => $normalizedV2,
                'area_m2' => self::varasToMeters($normalizedV2),
            ];
        }

        if ($areaM2 !== null) {
            $normalizedM2 = round($areaM2, 2);

            return [
                'area_v2' => self::metersToVaras($normalizedM2),
                'area_m2' => $normalizedM2,
            ];
        }

        $fallbackV2 = round((float) ($areaV2 ?? 0.0), 2);

        return [
            'area_v2' => $fallbackV2,
            'area_m2' => self::varasToMeters($fallbackV2),
        ];
    }
}
