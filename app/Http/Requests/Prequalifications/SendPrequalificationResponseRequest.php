<?php

declare(strict_types=1);

namespace App\Http\Requests\Prequalifications;

use App\Enums\PrequalificationStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SendPrequalificationResponseRequest extends FormRequest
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
            'status' => ['required', Rule::enum(PrequalificationStatus::class)],
            'admin_response' => ['required', 'string', 'min:5', 'max:5000'],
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
            'admin_response.required' => 'Escribe una respuesta antes de enviar el correo al cliente.',
            'admin_response.min' => 'La respuesta debe contener al menos 5 caracteres.',
        ];
    }
}
