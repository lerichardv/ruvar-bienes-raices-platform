<?php

declare(strict_types=1);

namespace App\Http\Requests\Projects;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class SyncProjectPropertiesRequest extends FormRequest
{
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
            'property_ids' => ['present', 'array', 'max:200'],
            'property_ids.*' => ['integer', 'min:1', 'exists:properties,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'property_ids.*.exists' => 'Una o más propiedades seleccionadas no existen.',
        ];
    }
}
