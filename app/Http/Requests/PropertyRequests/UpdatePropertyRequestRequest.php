<?php

declare(strict_types=1);

namespace App\Http\Requests\PropertyRequests;

use App\Enums\PropertyRequestStatus;
use App\Models\PropertyRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePropertyRequestRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to update this property request.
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
     * Normalize nullable fields before validation.
     */
    protected function prepareForValidation(): void
    {
        $assignedTo = $this->input('assigned_to');
        $nextFollowUp = $this->input('next_follow_up_at');

        $this->merge([
            'assigned_to' => is_scalar($assignedTo) && trim((string) $assignedTo) !== '' && $assignedTo !== 'none'
                ? (int) $assignedTo
                : null,
            'next_follow_up_at' => is_string($nextFollowUp) && trim($nextFollowUp) !== ''
                ? trim($nextFollowUp)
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
            'status' => ['required', Rule::enum(PropertyRequestStatus::class)],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'next_follow_up_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Selecciona un estado válido.',
            'status.enum' => 'El estado seleccionado no es válido.',
            'assigned_to.exists' => 'El asesor seleccionado no existe.',
            'next_follow_up_at.date' => 'Ingresa una fecha y hora de seguimiento válida.',
        ];
    }
}
