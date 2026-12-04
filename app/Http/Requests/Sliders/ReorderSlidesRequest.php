<?php

declare(strict_types=1);

namespace App\Http\Requests\Sliders;

use App\Models\Slider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderSlidesRequest extends FormRequest
{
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
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Slider|null $slider */
        $slider = $this->route('slider');

        return [
            'slide_ids' => ['required', 'array', 'min:1', 'max:50'],
            'slide_ids.*' => [
                'required',
                'integer',
                Rule::exists('slides', 'id')->where('slider_id', $slider?->id ?? 0),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'slide_ids.required' => 'El orden de las diapositivas es obligatorio.',
            'slide_ids.*.exists' => 'Una o más diapositivas no pertenecen a este slider.',
        ];
    }
}
