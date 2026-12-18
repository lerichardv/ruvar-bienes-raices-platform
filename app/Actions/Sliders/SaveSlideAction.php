<?php

declare(strict_types=1);

namespace App\Actions\Sliders;

use App\Enums\SlideActionType;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use App\Services\Media\ImageOptimizationService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SaveSlideAction
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    /**
     * Create or update a slide within a slider.
     *
     * @param  array<string, mixed>  $validated
     */
    public function execute(
        Slider $slider,
        array $validated,
        ?UploadedFile $imageFile,
        User $actor,
        ?Slide $slide = null,
    ): Slide {
        return DB::transaction(function () use ($slider, $validated, $imageFile, $actor, $slide): Slide {
            $rawBadgeText = $validated['badge_text'] ?? null;
            $badgeText = is_string($rawBadgeText) && trim($rawBadgeText) !== ''
                ? trim($rawBadgeText)
                : null;

            $rawBadgeIcon = $validated['badge_icon'] ?? null;
            $badgeIcon = $badgeText !== null && is_string($rawBadgeIcon) && trim($rawBadgeIcon) !== ''
                ? trim($rawBadgeIcon)
                : null;

            $rawDescription = $validated['description'] ?? null;
            $description = is_string($rawDescription) && trim($rawDescription) !== ''
                ? trim($rawDescription)
                : null;

            $rawButtonLabel = $validated['button_label'] ?? null;
            $buttonLabel = is_string($rawButtonLabel) && trim($rawButtonLabel) !== ''
                ? trim($rawButtonLabel)
                : null;

            $actionType = SlideActionType::tryFrom((string) ($validated['button_action_type'] ?? SlideActionType::Custom->value))
                ?? SlideActionType::Custom;

            $rawButtonAction = $validated['button_action'] ?? null;
            $buttonAction = is_string($rawButtonAction) && trim($rawButtonAction) !== ''
                ? trim($rawButtonAction)
                : null;

            $buttonPropertyId = isset($validated['button_property_id']) && is_numeric($validated['button_property_id'])
                ? (int) $validated['button_property_id']
                : null;

            $buttonProjectId = isset($validated['button_project_id']) && is_numeric($validated['button_project_id'])
                ? (int) $validated['button_project_id']
                : null;

            $rawWhatsappMessage = $validated['button_whatsapp_message'] ?? null;
            $whatsappMessage = is_string($rawWhatsappMessage) && trim($rawWhatsappMessage) !== ''
                ? trim($rawWhatsappMessage)
                : null;

            $openInNewTab = (bool) ($validated['open_in_new_tab'] ?? false);

            if ($buttonLabel === null) {
                $actionType = SlideActionType::Custom;
                $buttonAction = null;
                $buttonPropertyId = null;
                $buttonProjectId = null;
                $whatsappMessage = null;
            } else {
                match ($actionType) {
                    SlideActionType::Custom => [
                        $buttonPropertyId = null,
                        $buttonProjectId = null,
                        $whatsappMessage = null,
                    ],
                    SlideActionType::Whatsapp => [
                        $buttonAction = null,
                        $buttonPropertyId = null,
                        $buttonProjectId = null,
                        $openInNewTab = true,
                    ],
                    SlideActionType::Property => [
                        $buttonAction = null,
                        $buttonProjectId = null,
                        $whatsappMessage = null,
                    ],
                    SlideActionType::Project => [
                        $buttonAction = null,
                        $buttonPropertyId = null,
                        $whatsappMessage = null,
                    ],
                };
            }

            $attributes = [
                'slider_id' => $slider->id,
                'badge_text' => $badgeText,
                'badge_icon' => $badgeIcon,
                'title' => trim((string) $validated['title']),
                'description' => $description,
                'button_label' => $buttonLabel,
                'button_action_type' => $actionType->value,
                'button_action' => $buttonAction,
                'button_property_id' => $buttonPropertyId,
                'button_project_id' => $buttonProjectId,
                'button_whatsapp_message' => $whatsappMessage,
                'open_in_new_tab' => $openInNewTab,
                'is_active' => (bool) ($validated['is_active'] ?? true),
                'updated_by' => $actor->id,
            ];

            if ($imageFile !== null) {
                $storedPath = $this->imageOptimizer->optimizeAndStore($imageFile, "sliders/{$slider->id}", 'public');

                if ($slide !== null && $slide->image_disk !== 'asset') {
                    Storage::disk($slide->image_disk)->delete($slide->image_path);
                }

                $attributes['image_disk'] = 'public';
                $attributes['image_path'] = $storedPath;
                $attributes['original_name'] = $imageFile->getClientOriginalName();
            }

            if ($slide === null) {
                $maxOrder = (int) ($slider->slides()->max('sort_order') ?? -1);
                $attributes['sort_order'] = $maxOrder + 1;
                $attributes['created_by'] = $actor->id;

                $slide = Slide::create($attributes);
            } else {
                $slide->update($attributes);
            }

            return $slide->fresh(['buttonProperty', 'buttonProject']) ?? $slide;
        });
    }
}
