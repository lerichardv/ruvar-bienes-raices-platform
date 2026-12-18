<?php

declare(strict_types=1);

namespace App\Http\Requests\Banks;

use App\Models\Bank;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBankRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to update this bank.
     */
    public function authorize(): bool
    {
        /** @var Bank|null $bank */
        $bank = $this->route('bank');

        return $bank !== null && ($this->user()?->can('update', $bank) ?? false);
    }

    /**
     * Normalize inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'notes' => is_string($this->input('notes')) && trim($this->input('notes')) !== ''
                ? trim($this->input('notes'))
                : null,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
            'clear_logo' => $this->boolean('clear_logo'),
            'sort_order' => $this->filled('sort_order') ? (int) $this->input('sort_order') : 0,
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
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'annual_interest_rate' => ['required', 'numeric', 'min:0', 'max:60'],
            'min_down_payment_percent' => ['required', 'numeric', 'min:0', 'max:90'],
            'default_term_years' => ['required', 'integer', 'min:1', 'max:40', 'lte:max_term_years'],
            'max_term_years' => ['required', 'integer', 'min:1', 'max:40', 'gte:default_term_years'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['required', 'boolean'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:51200'],
            'clear_logo' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Ingresa el nombre del banco.',
            'annual_interest_rate.required' => 'Ingresa la tasa de interés anual.',
            'annual_interest_rate.numeric' => 'La tasa de interés debe ser un número válido.',
            'annual_interest_rate.max' => 'La tasa anual no puede superar el 60%.',
            'min_down_payment_percent.required' => 'Ingresa el porcentaje mínimo de prima.',
            'default_term_years.lte' => 'El plazo sugerido no puede superar el plazo máximo.',
            'max_term_years.gte' => 'El plazo máximo debe ser igual o mayor al plazo sugerido.',
            'logo.image' => 'El logotipo debe ser una imagen válida (JPG, PNG o WebP).',
            'logo.max' => 'El logotipo no puede superar los 2 MB.',
        ];
    }
}
