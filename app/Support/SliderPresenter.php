<?php

declare(strict_types=1);

namespace App\Support;

use App\Enums\SlideActionType;
use App\Models\Setting;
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
            : $slider->slides()->with(['buttonProperty', 'buttonProject'])->get();

        if ($onlyActiveSlides) {
            $slidesCollection = $slidesCollection->where('is_active', true);
        }

        $configuredPhone = Setting::publicContactMap()['phone'];

        $slides = $slidesCollection
            ->map(fn (Slide $slide): array => self::slideToArray($slide, $configuredPhone))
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
     * Format a Slide model for Inertia props, resolving dynamic CTA actions.
     *
     * @return array<string, mixed>
     */
    public static function slideToArray(Slide $slide, ?string $configuredPhone = null): array
    {
        $actionType = $slide->button_action_type ?? SlideActionType::Custom;
        $phone = $configuredPhone ?? Setting::publicContactMap()['phone'];
        $resolvedAction = null;
        $targetLabel = null;
        $openInNewTab = $slide->open_in_new_tab;

        if ($slide->button_label !== null && trim($slide->button_label) !== '') {
            if ($actionType === SlideActionType::Custom) {
                $resolvedAction = $slide->button_action;
                $targetLabel = $slide->button_action;
            } elseif ($actionType === SlideActionType::Whatsapp) {
                $openInNewTab = true;
                $digits = preg_replace('/\D+/', '', (string) ($phone ?? ''));

                if (is_string($digits) && $digits !== '') {
                    $message = trim((string) ($slide->button_whatsapp_message ?? ''));
                    if ($message === '') {
                        $message = 'Hola, me gustaría recibir asesoría sobre las propiedades y proyectos de RUVAR Bienes Raíces.';
                    }
                    $resolvedAction = "https://wa.me/{$digits}?text=".rawurlencode($message);
                    $targetLabel = "WhatsApp ({$phone})";
                }
            } elseif ($actionType === SlideActionType::Property) {
                $property = $slide->relationLoaded('buttonProperty')
                    ? $slide->buttonProperty
                    : $slide->buttonProperty()->first();

                if ($property !== null) {
                    $targetLabel = $property->name;
                    if ($property->is_active) {
                        $resolvedAction = route('properties.show', $property->slug, false);
                    }
                }
            } elseif ($actionType === SlideActionType::Project) {
                $project = $slide->relationLoaded('buttonProject')
                    ? $slide->buttonProject
                    : $slide->buttonProject()->first();

                if ($project !== null) {
                    $targetLabel = $project->name;
                    if ($project->is_active) {
                        $resolvedAction = route('projects.show', $project->slug, false);
                    }
                }
            }
        }

        return [
            'id' => $slide->id,
            'slider_id' => $slide->slider_id,
            'badge_text' => $slide->badge_text,
            'badge_icon' => $slide->badge_icon,
            'title' => $slide->title,
            'description' => $slide->description,
            'button_label' => $slide->button_label,
            'button_action_type' => $actionType->value,
            'button_action_type_label' => $actionType->label(),
            'button_action' => $resolvedAction,
            'button_property_id' => $slide->button_property_id,
            'button_project_id' => $slide->button_project_id,
            'button_whatsapp_message' => $slide->button_whatsapp_message,
            'button_target_label' => $targetLabel,
            'open_in_new_tab' => $openInNewTab,
            'image_url' => $slide->image_url,
            'original_name' => $slide->original_name,
            'sort_order' => $slide->sort_order,
            'is_active' => $slide->is_active,
            'created_at' => $slide->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $slide->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }
}
