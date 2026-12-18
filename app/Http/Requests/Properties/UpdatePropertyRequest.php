<?php

declare(strict_types=1);

namespace App\Http\Requests\Properties;

use App\Concerns\PropertyValidationRules;
use App\Models\Property;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePropertyRequest extends FormRequest
{
    use PropertyValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Property|null $property */
        $property = $this->route('property');

        if ($property === null) {
            return false;
        }

        return $this->user()?->can('update', $property) ?? false;
    }

    /**
     * Prepare input data before validation.
     */
    protected function prepareForValidation(): void
    {
        $rawProjectId = $this->input('project_id');
        $projectId = is_scalar($rawProjectId) && trim((string) $rawProjectId) !== '' && $rawProjectId !== 'none'
            ? $rawProjectId
            : null;

        $rawAddress = $this->input('address');
        $address = is_string($rawAddress) && trim($rawAddress) !== ''
            ? trim($rawAddress)
            : null;

        $this->merge([
            'project_id' => $projectId,
            'quantity' => $projectId !== null ? $this->input('quantity') : null,
            'address' => $address,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : false,
            'has_deal' => $this->has('has_deal') ? $this->boolean('has_deal') : false,
            'amenities' => $this->input('amenities', []),
            'rental_rules' => $this->input('rental_rules', []),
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
            ...$this->propertyRules(),
            'deleted_image_ids' => ['nullable', 'array'],
            'deleted_image_ids.*' => ['integer', 'min:1'],
            'existing_image_order' => ['nullable', 'array'],
            'existing_image_order.*' => ['integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->propertyValidationMessages();
    }
}
