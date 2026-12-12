<?php

declare(strict_types=1);

namespace App\Http\Requests\PropertyRequests;

use App\Enums\PropertyListingType;
use App\Enums\PropertySubmissionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePropertyRequestRequest extends FormRequest
{
    /**
     * Anyone on the public website can submit a property request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalize trimmed string inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'phone' => is_string($this->input('phone')) ? trim($this->input('phone')) : $this->input('phone'),
            'email' => is_string($this->input('email')) ? trim($this->input('email')) : $this->input('email'),
            'location' => is_string($this->input('location')) ? trim($this->input('location')) : $this->input('location'),
            'message' => is_string($this->input('message')) && trim($this->input('message')) !== ''
                ? trim($this->input('message'))
                : null,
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
            'property_type' => ['required', Rule::enum(PropertySubmissionType::class)],
            'listing_type' => ['required', Rule::enum(PropertyListingType::class)],
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'phone' => ['required', 'string', 'min:7', 'max:60'],
            'email' => ['required', 'email', 'max:160'],
            'location' => ['required', 'string', 'min:2', 'max:255'],
            'message' => ['nullable', 'string', 'max:2000'],
            'website' => ['nullable', 'max:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'property_type.required' => 'Selecciona el tipo de inmueble.',
            'property_type.enum' => 'El tipo de inmueble seleccionado no es válido.',
            'listing_type.required' => 'Indica si deseas vender o alquilar tu propiedad.',
            'listing_type.enum' => 'El tipo de operación seleccionado no es válido.',
            'name.required' => 'Ingresa tu nombre completo.',
            'name.min' => 'El nombre debe tener al menos 2 caracteres.',
            'phone.required' => 'Ingresa un número de teléfono o WhatsApp.',
            'phone.min' => 'Ingresa un número de teléfono válido.',
            'email.required' => 'Ingresa tu correo electrónico.',
            'email.email' => 'Ingresa un correo electrónico válido.',
            'location.required' => 'Indica en qué zona está ubicada la propiedad.',
            'message.max' => 'El mensaje no puede superar los 2,000 caracteres.',
            'website.max' => 'Solicitud inválida.',
        ];
    }
}
