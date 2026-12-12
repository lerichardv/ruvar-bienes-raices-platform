<?php

declare(strict_types=1);

namespace App\Http\Requests\PropertyRequests;

use App\Models\PropertyRequest;
use Illuminate\Foundation\Http\FormRequest;

class SendPropertyRequestEmailRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to email the customer for this request.
     */
    public function authorize(): bool
    {
        /** @var PropertyRequest|null $propertyRequest */
        $propertyRequest = $this->route('propertyRequest');

        if ($propertyRequest === null) {
            return false;
        }

        return $this->user()?->can('update', $propertyRequest) ?? false;
    }

    /**
     * Trim email subject and body before validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'subject' => is_string($this->input('subject')) ? trim($this->input('subject')) : $this->input('subject'),
            'body' => is_string($this->input('body')) ? trim($this->input('body')) : $this->input('body'),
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
            'subject' => ['required', 'string', 'min:3', 'max:180'],
            'body' => ['required', 'string', 'min:5', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'subject.required' => 'Ingresa el asunto del correo electrónico.',
            'subject.min' => 'El asunto debe tener al menos 3 caracteres.',
            'body.required' => 'Escribe el mensaje para el cliente.',
            'body.min' => 'El mensaje debe tener al menos 5 caracteres.',
        ];
    }
}
