<?php

declare(strict_types=1);

namespace App\Actions\Sliders;

use App\Models\Slider;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SaveSliderAction
{
    /**
     * Create or update a slider configuration.
     *
     * @param  array<string, mixed>  $validated
     */
    public function execute(
        array $validated,
        User $actor,
        ?Slider $slider = null,
    ): Slider {
        return DB::transaction(function () use ($validated, $actor, $slider): Slider {
            $rawDescription = $validated['description'] ?? null;
            $description = is_string($rawDescription) && trim($rawDescription) !== ''
                ? trim($rawDescription)
                : null;

            $attributes = [
                'name' => trim((string) $validated['name']),
                'slug' => $slider?->slug === 'hero' ? 'hero' : trim((string) $validated['slug']),
                'description' => $description,
                'autoplay' => (bool) ($validated['autoplay'] ?? true),
                'autoplay_interval_ms' => (int) ($validated['autoplay_interval_ms'] ?? 6000),
                'show_arrows' => (bool) ($validated['show_arrows'] ?? true),
                'show_indicators' => (bool) ($validated['show_indicators'] ?? true),
                'is_active' => (bool) ($validated['is_active'] ?? true),
                'updated_by' => $actor->id,
            ];

            if ($slider === null) {
                $attributes['created_by'] = $actor->id;
                $slider = Slider::create($attributes);
            } else {
                $slider->update($attributes);
            }

            return $slider->fresh(['slides']) ?? $slider;
        });
    }
}
