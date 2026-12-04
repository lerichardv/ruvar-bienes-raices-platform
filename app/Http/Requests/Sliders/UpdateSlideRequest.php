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
        $this->prepareSlideInputs();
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
