<?php

declare(strict_types=1);

namespace App\Http\Requests\Prequalifications;

use App\Enums\IncomeType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePrequalificationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'property_id' => ['nullable', 'integer', 'exists:properties,id', 'required_without:project_id'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id', 'required_without:property_id'],
            'dni' => ['required', 'string', 'min:5', 'max:40'],
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:180'],
            'phone' => ['required', 'string', 'max:60'],
            'city' => ['required', 'string', 'max:120'],
            'income_type' => ['required', Rule::enum(IncomeType::class)],
            'income_value' => ['required', 'numeric', 'min:1', 'max:999999999.99'],
            'employment_tenure' => ['nullable', 'string', 'max:120', 'required_if:income_type,job'],
        ];
    }

    /**
     * Get custom validation messages in Spanish.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'dni.required' => 'El número de identidad (DNI) es obligatorio.',
            'dni.min' => 'Ingresa un DNI válido.',
            'name.required' => 'Tu nombre completo es obligatorio.',
            'email.required' => 'El correo electrónico es obligatorio.',
            'email.email' => 'Ingresa un correo electrónico válido.',
            'phone.required' => 'El teléfono de contacto es obligatorio.',
            'city.required' => 'La ciudad es obligatoria.',
            'income_type.required' => 'Selecciona tu tipo de ingreso.',
            'income_value.required' => 'Ingresa tu ingreso mensual aproximado.',
            'income_value.min' => 'El ingreso mensual debe ser mayor a cero.',
            'employment_tenure.required_if' => 'Indica el tiempo que llevas trabajando en tu empleo actual.',
        ];
    }
}
