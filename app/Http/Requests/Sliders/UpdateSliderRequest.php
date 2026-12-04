<?php

declare(strict_types=1);

namespace App\Http\Requests\Sliders;

use App\Concerns\SliderValidationRules;
use App\Models\Slider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class UpdateSliderRequest extends FormRequest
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
        /** @var Slider|null $slider */
        $slider = $this->route('slider');
        $slugSource = trim((string) $this->input('slug', ''));
        $nameSource = trim((string) $this->input('name', ''));

        $resolvedSlug = $slider?->slug === 'hero'
            ? 'hero'
            : Str::slug($slugSource !== '' ? $slugSource : $nameSource);

        $this->merge([
            'slug' => $resolvedSlug,
            'autoplay' => $this->has('autoplay') ? $this->boolean('autoplay') : true,
            'show_arrows' => $this->has('show_arrows') ? $this->boolean('show_arrows') : true,
            'show_indicators' => $this->has('show_indicators') ? $this->boolean('show_indicators') : true,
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
        /** @var Slider|null $slider */
        $slider = $this->route('slider');

        return $this->sliderRules($slider);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->sliderValidationMessages();
    }
}
