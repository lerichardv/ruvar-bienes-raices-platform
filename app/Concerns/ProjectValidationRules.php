<?php

declare(strict_types=1);

namespace App\Concerns;

trait ProjectValidationRules
{
    use GalleryValidationRules;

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
            'city' => ['nullable', 'string', 'max:120'],
            'short_description' => ['required', 'string', 'max:320'],
            'description' => ['nullable', 'string', 'max:20000'],
            'is_active' => ['required', 'boolean'],
            'amenities' => ['present', 'array', 'max:50'],
            'amenities.*.label' => ['required', 'string', 'max:100'],
            'amenities.*.icon' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z][A-Za-z0-9-]*$/'],
            'faqs' => ['nullable', 'array', 'max:30'],
            'faqs.*.question' => ['required', 'string', 'max:255'],
            'faqs.*.answer' => ['required', 'string', 'max:5000'],
            'property_ids' => ['nullable', 'array', 'max:200'],
            'property_ids.*' => ['integer', 'min:1', 'exists:properties,id'],
            ...$this->galleryMediaRules(),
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
            'short_description.required' => 'La descripción corta del proyecto es obligatoria.',
            'short_description.max' => 'La descripción corta no debe superar los 320 caracteres.',
            'amenities.*.label.required' => 'Cada amenidad debe tener un texto descriptivo.',
            'faqs.*.question.required' => 'Cada pregunta frecuente debe tener un título.',
            'faqs.*.question.max' => 'La pregunta no debe superar los 255 caracteres.',
            'faqs.*.answer.required' => 'Cada pregunta frecuente debe tener una respuesta.',
            'faqs.*.answer.max' => 'La respuesta no debe superar los 5,000 caracteres.',
            'property_ids.*.exists' => 'Una o más propiedades seleccionadas no existen.',
            ...$this->galleryMediaMessages(),
        ];
    }
}
