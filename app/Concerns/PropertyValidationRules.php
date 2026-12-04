<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Enums\AreaUnit;
use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use Closure;
use Illuminate\Validation\Rule;

trait PropertyValidationRules
{
    /**
     * Get the common validation rules for creating and updating a property.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function propertyRules(): array
    {
        $isRent = $this->input('listing_type') === PropertyListingType::Rent->value;
        $hasDeal = (bool) $this->input('has_deal');
        $sourceUnit = $this->input('area_source_unit');

        return [
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'listing_type' => ['required', Rule::enum(PropertyListingType::class)],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'currency' => ['required', Rule::enum(PropertyCurrency::class)],
            'has_deal' => ['required', 'boolean'],
            'deal_price' => [
                Rule::when(
                    $hasDeal,
                    ['required', 'numeric', 'min:0', 'lt:price', 'max:9999999999.99'],
                    ['nullable', 'numeric', 'min:0', 'max:9999999999.99'],
                ),
            ],
            'area_source_unit' => ['required', Rule::enum(AreaUnit::class)],
            'area_v2' => [
                Rule::when(
                    $sourceUnit === AreaUnit::SquareVaras->value,
                    ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
                    ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
                ),
            ],
            'area_m2' => [
                Rule::when(
                    $sourceUnit === AreaUnit::SquareMeters->value,
                    ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
                    ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
                ),
            ],
            'construction_area_m2' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'bedrooms' => ['required', 'integer', 'min:0', 'max:100'],
            'bathrooms' => [
                'required',
                'numeric',
                'min:0',
                'max:100',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_numeric($value)) {
                        return;
                    }

                    $doubled = (float) $value * 2.0;

                    if (abs($doubled - round($doubled)) > 0.0001) {
                        $fail('El número de baños debe estar en incrementos de 0.5 (ej. 1, 1.5, 2).');
                    }
                },
            ],
            'floors' => ['required', 'integer', 'min:1', 'max:100'],
            'garage_capacity' => ['required', 'integer', 'min:0', 'max:100'],
            'is_active' => ['required', 'boolean'],
            'amenities' => ['present', 'array', 'max:50'],
            'amenities.*.label' => ['required', 'string', 'max:100'],
            'amenities.*.icon' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z][A-Za-z0-9-]*$/'],
            'rental_rules' => [
                Rule::when($isRent, ['present', 'array', 'max:50'], ['nullable', 'array']),
            ],
            'rental_rules.*.label' => [
                Rule::when($isRent, ['required', 'string', 'max:200'], ['nullable', 'string', 'max:200']),
            ],
            'rental_rules.*.icon' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z][A-Za-z0-9-]*$/'],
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
    protected function propertyValidationMessages(): array
    {
        return [
            'project_id.exists' => 'El proyecto seleccionado no existe.',
            'name.required' => 'El nombre de la propiedad es obligatorio.',
            'address.max' => 'La dirección no debe superar los 255 caracteres.',
            'description.max' => 'La descripción no debe superar los 5,000 caracteres.',
            'listing_type.required' => 'Selecciona si la propiedad es para venta o alquiler.',
            'price.required' => 'El precio de la propiedad es obligatorio.',
            'price.min' => 'El precio no puede ser negativo.',
            'deal_price.required' => 'Ingresa el precio de oferta cuando el descuento está activado.',
            'deal_price.lt' => 'El precio de oferta debe ser menor al precio original.',
            'area_v2.required' => 'Ingresa el tamaño en varas cuadradas.',
            'area_m2.required' => 'Ingresa el tamaño en metros cuadrados.',
            'bathrooms.required' => 'El número de baños es obligatorio.',
            'floors.min' => 'La propiedad debe tener al menos 1 piso.',
            'amenities.*.label.required' => 'Cada amenidad debe tener un texto descriptivo.',
            'rental_rules.*.label.required' => 'Cada regla de alquiler debe tener un texto descriptivo.',
            'images.*.image' => 'Cada archivo debe ser una imagen válida (JPG, PNG o WebP).',
            'images.*.max' => 'Cada imagen no debe superar los 5 MB.',
        ];
    }
}
