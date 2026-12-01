<?php

declare(strict_types=1);

namespace App\Concerns;

trait ProjectValidationRules
{
    /**
     * Get the common validation rules for creating and updating a project.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function projectRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'is_active' => ['required', 'boolean'],
            'amenities' => ['present', 'array', 'max:50'],
            'amenities.*.label' => ['required', 'string', 'max:100'],
            'amenities.*.icon' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z][A-Za-z0-9-]*$/'],
            'property_ids' => ['nullable', 'array', 'max:200'],
            'property_ids.*' => ['integer', 'min:1', 'exists:properties,id'],
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_order' => ['nullable', 'array', 'max:40'],
            'image_order.*' => ['string', 'max:50'],
            'cover_selection' => ['nullable', 'string', 'max:50'],
        ];
    }

    /**
     * Custom validation messages in Spanish.
     *
     * @return array<string, string>
     */
    protected function projectValidationMessages(): array
    {
        return [
            'name.required' => 'El nombre del proyecto es obligatorio.',
            'location.required' => 'La ubicación del proyecto es obligatoria.',
            'amenities.*.label.required' => 'Cada amenidad debe tener un texto descriptivo.',
            'property_ids.*.exists' => 'Una o más propiedades seleccionadas no existen.',
            'images.*.image' => 'Cada archivo debe ser una imagen válida (JPG, PNG o WebP).',
            'images.*.max' => 'Cada imagen no debe superar los 5 MB.',
        ];
    }
}
