<?php

declare(strict_types=1);

namespace App\Http\Requests\Sliders;

use App\Concerns\SliderValidationRules;
use App\Models\Slider;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSlideRequest extends FormRequest
{
    use SliderValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Slider|null $slider */
        $slider = $this->route('slider');

        return $slider !== null && ($this->user()?->can('update', $slider) ?? false);
    }

    /**
     * Prepare input data before validation.
     */
    protected function prepareForValidation(): void
    {
        $buttonLabel = trim((string) $this->input('button_label', ''));
        $buttonAction = trim((string) $this->input('button_action', ''));
        $description = trim((string) $this->input('description', ''));

        $this->merge([
            'description' => $description !== '' ? $description : null,
            'button_label' => $buttonLabel !== '' ? $buttonLabel : null,
            'button_action' => $buttonAction !== '' ? $buttonAction : null,
            'open_in_new_tab' => $this->has('open_in_new_tab') ? $this->boolean('open_in_new_tab') : false,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return $this->slideRules(imageRequired: false);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->sliderValidationMessages();
    }
}
