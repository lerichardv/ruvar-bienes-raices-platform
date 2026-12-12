<?php

declare(strict_types=1);

namespace App\Http\Requests\PropertyRequests;

use App\Enums\FollowUpChannel;
use App\Enums\PropertyRequestStatus;
use App\Models\PropertyRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePropertyRequestFollowUpRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to log a follow-up on this property request.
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
     * Normalize optional inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        $status = $this->input('status');
        $nextFollowUp = $this->input('next_follow_up_at');
        $subject = $this->input('subject');

        $this->merge([
            'notes' => is_string($this->input('notes')) ? trim($this->input('notes')) : $this->input('notes'),
            'subject' => is_string($subject) && trim($subject) !== '' ? trim($subject) : null,
            'status' => is_string($status) && trim($status) !== '' ? trim($status) : null,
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
            'channel' => ['required', Rule::enum(FollowUpChannel::class)],
            'subject' => ['nullable', 'string', 'max:180'],
            'notes' => ['required', 'string', 'min:2', 'max:3000'],
            'status' => ['nullable', Rule::enum(PropertyRequestStatus::class)],
            'next_follow_up_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'channel.required' => 'Selecciona el canal de seguimiento.',
            'channel.enum' => 'El canal de seguimiento seleccionado no es válido.',
            'notes.required' => 'Describe el detalle del seguimiento o nota.',
            'notes.min' => 'El seguimiento debe contener al menos 2 caracteres.',
            'notes.max' => 'El seguimiento no puede superar los 3,000 caracteres.',
            'status.enum' => 'El estado seleccionado no es válido.',
            'next_follow_up_at.date' => 'Ingresa una fecha válida para el próximo seguimiento.',
        ];
    }
}
