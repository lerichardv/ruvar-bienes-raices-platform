<?php

declare(strict_types=1);

namespace App\Http\Requests\Prequalifications;

use App\Enums\PrequalificationStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePrequalificationRequest extends FormRequest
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
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'admin_response' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
