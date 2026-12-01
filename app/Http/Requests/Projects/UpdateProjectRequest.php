<?php

declare(strict_types=1);

namespace App\Http\Requests\Projects;

use App\Concerns\ProjectValidationRules;
use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    use ProjectValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Project|null $project */
        $project = $this->route('project');

        if ($project === null) {
            return false;
        }

        return $this->user()?->can('update', $project) ?? false;
    }

    /**
     * Prepare input data before validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : false,
            'amenities' => $this->input('amenities', []),
            'property_ids' => $this->input('property_ids', []),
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
            ...$this->projectRules(),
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
        return $this->projectValidationMessages();
    }
}
