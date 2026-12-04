<?php

declare(strict_types=1);

namespace App\Concerns;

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
     * Get the validation rules for creating or updating a slide.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function slideRules(bool $imageRequired): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'button_label' => ['nullable', 'string', 'max:80', 'required_with:button_action'],
            'button_action' => [
                'nullable',
                'string',
                'max:500',
                'required_with:button_label',
                'regex:/^(#[A-Za-z0-9_-]+|\/[A-Za-z0-9\-._~\/?#\[\]@!$&\'()*+,;=%]*|https?:\/\/.+)$/',
            ],
            'open_in_new_tab' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
            'image' => [
                $imageRequired ? 'required' : 'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:8192',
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
            'button_label.required_with' => 'Ingresa el texto del botón si defines una acción o enlace.',
            'button_action.required_with' => 'Ingresa la acción o enlace si defines el texto del botón.',
            'button_action.regex' => 'La acción del botón debe ser un ancla (#seccion), ruta interna (/ruta) o URL (https://...).',
            'image.required' => 'La imagen de la diapositiva es obligatoria.',
            'image.image' => 'El archivo seleccionado debe ser una imagen válida (JPG, PNG o WebP).',
            'image.max' => 'La imagen no debe superar los 8 MB.',
        ];
    }
}
