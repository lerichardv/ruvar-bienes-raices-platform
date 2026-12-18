<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Enums\SlideActionType;
use App\Models\Slider;
use Illuminate\Validation\Rule;

trait SliderValidationRules
{
    /**
     * Get the validation rules for creating or updating a slider.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function sliderRules(?Slider $slider = null): array
    {
        $slugUniqueRule = Rule::unique('sliders', 'slug');

        if ($slider !== null) {
            $slugUniqueRule->ignore($slider->id);
        }

        return [
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slugUniqueRule],
            'description' => ['nullable', 'string', 'max:500'],
            'autoplay' => ['required', 'boolean'],
            'autoplay_interval_ms' => ['required', 'integer', 'min:2000', 'max:30000'],
            'show_arrows' => ['required', 'boolean'],
            'show_indicators' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * Normalize slide request inputs prior to validation.
     */
    protected function prepareSlideInputs(): void
    {
        $actionType = trim((string) $this->input('button_action_type', SlideActionType::Custom->value));
        $badgeText = trim((string) $this->input('badge_text', ''));
        $badgeIcon = trim((string) $this->input('badge_icon', ''));
        $buttonLabel = trim((string) $this->input('button_label', ''));
        $buttonAction = trim((string) $this->input('button_action', ''));
        $whatsappMessage = trim((string) $this->input('button_whatsapp_message', ''));
        $description = trim((string) $this->input('description', ''));
        $propertyId = $this->input('button_property_id');
        $projectId = $this->input('button_project_id');

        $this->merge([
            'badge_text' => $badgeText !== '' ? $badgeText : null,
            'badge_icon' => $badgeIcon !== '' ? $badgeIcon : null,
            'description' => $description !== '' ? $description : null,
            'button_action_type' => $actionType !== '' ? $actionType : SlideActionType::Custom->value,
            'button_label' => $buttonLabel !== '' ? $buttonLabel : null,
            'button_action' => $buttonAction !== '' ? $buttonAction : null,
            'button_property_id' => is_numeric($propertyId) && (int) $propertyId > 0 ? (int) $propertyId : null,
            'button_project_id' => is_numeric($projectId) && (int) $projectId > 0 ? (int) $projectId : null,
            'button_whatsapp_message' => $whatsappMessage !== '' ? $whatsappMessage : null,
            'open_in_new_tab' => $this->has('open_in_new_tab') ? $this->boolean('open_in_new_tab') : false,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
        ]);
    }

    /**
     * Get the validation rules for creating or updating a slide.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function slideRules(bool $imageRequired): array
    {
        $actionType = (string) $this->input('button_action_type', SlideActionType::Custom->value);
        $hasLabel = trim((string) $this->input('button_label', '')) !== '';
        $hasCustomAction = trim((string) $this->input('button_action', '')) !== '';
        $hasPropertyTarget = $this->input('button_property_id') !== null;
        $hasProjectTarget = $this->input('button_project_id') !== null;

        return [
            'badge_text' => ['nullable', 'string', 'max:80'],
            'badge_icon' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'button_action_type' => ['required', Rule::enum(SlideActionType::class)],
            'button_label' => [
                'nullable',
                'string',
                'max:80',
                Rule::when(
                    ($actionType === SlideActionType::Custom->value && $hasCustomAction)
                    || ($actionType === SlideActionType::Property->value && $hasPropertyTarget)
                    || ($actionType === SlideActionType::Project->value && $hasProjectTarget),
                    ['required'],
                ),
            ],
            'button_action' => [
                'nullable',
                'string',
                'max:500',
                Rule::when($actionType === SlideActionType::Custom->value && $hasLabel, ['required']),
                'regex:/^(#[A-Za-z0-9_-]+|\/[A-Za-z0-9\-._~\/?#\[\]@!$&\'()*+,;=%]*|https?:\/\/.+)$/',
            ],
            'button_property_id' => [
                'nullable',
                'integer',
                Rule::when($actionType === SlideActionType::Property->value && $hasLabel, ['required']),
                Rule::exists('properties', 'id')->whereNull('deleted_at'),
            ],
            'button_project_id' => [
                'nullable',
                'integer',
                Rule::when($actionType === SlideActionType::Project->value && $hasLabel, ['required']),
                Rule::exists('projects', 'id')->whereNull('deleted_at'),
            ],
            'button_whatsapp_message' => ['nullable', 'string', 'max:500'],
            'open_in_new_tab' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
            'image' => [
                $imageRequired ? 'required' : 'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:51200',
            ],
        ];
    }

    /**
     * Custom validation messages in Spanish.
     *
     * @return array<string, string>
     */
    protected function sliderValidationMessages(): array
    {
        return [
            'name.required' => 'El nombre del slider es obligatorio.',
            'slug.required' => 'El identificador (slug) del slider es obligatorio.',
            'slug.regex' => 'El slug solo puede contener minúsculas, números y guiones.',
            'slug.unique' => 'Ya existe otro slider con ese identificador.',
            'autoplay_interval_ms.min' => 'El intervalo de rotación debe ser de al menos 2,000 ms (2 segundos).',
            'autoplay_interval_ms.max' => 'El intervalo de rotación no debe superar los 30,000 ms (30 segundos).',
            'title.required' => 'El título de la diapositiva es obligatorio.',
            'badge_text.max' => 'El texto de la etiqueta no debe superar los 80 caracteres.',
            'badge_icon.max' => 'El identificador del ícono no debe superar los 80 caracteres.',
            'button_action_type.enum' => 'El tipo de acción seleccionado no es válido.',
            'button_label.required' => 'Ingresa el texto del botón si defines una acción o destino.',
            'button_action.required' => 'Ingresa la acción o enlace si defines el texto del botón.',
            'button_action.regex' => 'La acción del botón debe ser un ancla (#seccion), ruta interna (/ruta) o URL (https://...).',
            'button_property_id.required' => 'Selecciona la propiedad a la que dirigirá el botón.',
            'button_property_id.exists' => 'La propiedad seleccionada no existe o fue archivada.',
            'button_project_id.required' => 'Selecciona el proyecto al que dirigirá el botón.',
            'button_project_id.exists' => 'El proyecto seleccionado no existe o fue archivado.',
            'image.required' => 'La imagen de la diapositiva es obligatoria.',
            'image.image' => 'El archivo seleccionado debe ser una imagen válida (JPG, PNG o WebP).',
            'image.max' => 'La imagen no debe superar los 50 MB.',
        ];
    }
}
