<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Slide;
use App\Models\Slider;

final class SliderPresenter
{
    /**
     * Format a Slider model and its slides for dashboard management or public rendering.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Slider $slider, bool $onlyActiveSlides = false): array
    {
        $slidesCollection = $slider->relationLoaded('slides')
            ? $slider->slides
            : $slider->slides()->get();

        if ($onlyActiveSlides) {
            $slidesCollection = $slidesCollection->where('is_active', true);
        }

        $slides = $slidesCollection
            ->map(fn (Slide $slide): array => self::slideToArray($slide))
            ->values()
            ->all();

        return [
            'id' => $slider->id,
            'name' => $slider->name,
            'slug' => $slider->slug,
            'description' => $slider->description,
            'autoplay' => $slider->autoplay,
            'autoplay_interval_ms' => $slider->autoplay_interval_ms,
            'show_arrows' => $slider->show_arrows,
            'show_indicators' => $slider->show_indicators,
            'is_active' => $slider->is_active,
            'slides' => $slides,
            'slides_count' => count($slides),
            'created_at' => $slider->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $slider->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }

    /**
     * Format a Slide model for Inertia props.
     *
     * @return array<string, mixed>
     */
    public static function slideToArray(Slide $slide): array
    {
        return [
            'id' => $slide->id,
            'slider_id' => $slide->slider_id,
            'title' => $slide->title,
            'description' => $slide->description,
            'button_label' => $slide->button_label,
            'button_action' => $slide->button_action,
            'open_in_new_tab' => $slide->open_in_new_tab,
            'image_url' => $slide->image_url,
            'original_name' => $slide->original_name,
            'sort_order' => $slide->sort_order,
            'is_active' => $slide->is_active,
            'created_at' => $slide->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $slide->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }
}
