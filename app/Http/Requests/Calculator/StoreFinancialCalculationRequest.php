<?php

declare(strict_types=1);

namespace App\Http\Requests\Calculator;

use App\Enums\PropertyCurrency;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFinancialCalculationRequest extends FormRequest
{
    /**
     * Any visitor can run and save a financial calculation.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalize nullable foreign keys and booleans before validation.
     */
    protected function prepareForValidation(): void
    {
        $propertyId = $this->input('property_id');
        $bankId = $this->input('bank_id');

        $this->merge([
            'property_id' => is_scalar($propertyId) && trim((string) $propertyId) !== ''
                ? (int) $propertyId
                : null,
            'bank_id' => is_scalar($bankId) && trim((string) $bankId) !== ''
                ? (int) $bankId
                : null,
            'is_custom_rate' => $this->boolean('is_custom_rate'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'property_id' => [
                'nullable',
                'integer',
                Rule::exists('properties', 'id')
                    ->where('is_active', true)
                    ->whereNull('deleted_at'),
            ],
            'currency' => ['required', Rule::enum(PropertyCurrency::class)],
            'property_price' => ['required', 'numeric', 'min:1000', 'max:999999999'],
            'down_payment_percent' => ['required', 'numeric', 'min:0', 'max:95'],
            'bank_id' => [
                'nullable',
                'integer',
                Rule::exists('banks', 'id')
                    ->where('is_active', true)
                    ->whereNull('deleted_at'),
            ],
            'is_custom_rate' => ['required', 'boolean'],
            'annual_interest_rate' => ['required', 'numeric', 'min:0', 'max:60'],
            'term_years' => ['required', 'integer', 'min:1', 'max:40'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'property_id.exists' => 'La propiedad seleccionada no está disponible.',
            'currency.required' => 'Selecciona una moneda válida.',
            'property_price.required' => 'Ingresa el precio de la propiedad.',
            'property_price.min' => 'El precio de la propiedad debe ser mayor o igual a 1,000.',
            'down_payment_percent.required' => 'Ingresa el porcentaje de prima.',
            'down_payment_percent.max' => 'La prima no puede superar el 95%.',
            'bank_id.exists' => 'El banco seleccionado no está disponible.',
            'annual_interest_rate.required' => 'Ingresa una tasa de interés anual válida.',
            'annual_interest_rate.max' => 'La tasa anual no puede superar el 60%.',
            'term_years.required' => 'Selecciona el plazo en años.',
            'term_years.min' => 'El plazo mínimo es de 1 año.',
            'term_years.max' => 'El plazo máximo es de 40 años.',
        ];
    }
}
