<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\SettingType;
use App\Models\Setting;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateSettingRequest extends FormRequest
{
    private bool $invalidJsonObject = false;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var Setting|null $setting */
        $setting = $this->route('setting');

        return $setting !== null && ($this->user()?->can('update', $setting) ?? false);
    }

    /**
     * Prepare input data before validation according to the setting's immutable type.
     */
    protected function prepareForValidation(): void
    {
        /** @var Setting|null $setting */
        $setting = $this->route('setting');

        if ($setting === null) {
            return;
        }

        if ($setting->type === SettingType::Boolean) {
            $this->merge([
                'value' => $this->boolean('value'),
            ]);

            return;
        }

        if ($setting->type === SettingType::Integer) {
            $raw = $this->input('value');
            $trimmed = is_string($raw) ? trim($raw) : $raw;

            $this->merge([
                'value' => $trimmed === '' ? null : $trimmed,
            ]);

            return;
        }

        if ($setting->type === SettingType::Object) {
            $raw = $this->input('value');

            if (is_string($raw)) {
                $trimmed = trim($raw);

                if ($trimmed === '') {
                    $this->merge(['value' => null]);

                    return;
                }

                $decoded = json_decode($trimmed, true);

                if (! is_array($decoded) || json_last_error() !== JSON_ERROR_NONE) {
                    $this->invalidJsonObject = true;

                    return;
                }

                $this->merge(['value' => $decoded]);
            }
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Setting|null $setting */
        $setting = $this->route('setting');

        if ($setting === null) {
            return [];
        }

        $inputType = $setting->meta['input_type'] ?? null;

        return match ($setting->type) {
            SettingType::String => [
                'value' => array_values(array_filter([
                    'nullable',
                    'string',
                    'max:500',
                    $inputType === 'email' ? 'email' : null,
                ])),
            ],
            SettingType::Text => [
                'value' => ['nullable', 'string', 'max:5000'],
            ],
            SettingType::Integer => [
                'value' => ['nullable', 'integer'],
            ],
            SettingType::Boolean => [
                'value' => ['required', 'boolean'],
            ],
            SettingType::Object => $inputType === 'whatsapp_numbers'
                ? [
                    'value' => ['nullable', 'array'],
                    'value.*.country_code' => ['required', 'string', 'regex:/^\+\d{1,4}$/'],
                    'value.*.number' => ['required', 'string', 'regex:/^\d{6,15}$/'],
                ]
                : [
                    'value' => ['nullable', 'array'],
                ],
            SettingType::Image => [
                'file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:51200'],
                'clear_file' => ['nullable', 'boolean'],
            ],
            SettingType::File => [
                'file' => ['nullable', 'file', 'max:10240'],
                'clear_file' => ['nullable', 'boolean'],
            ],
        };
    }

    /**
     * Validate JSON syntax when an object setting is submitted as a raw JSON string.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->invalidJsonObject) {
                    $validator->errors()->add(
                        'value',
                        'El valor debe ser un objeto JSON válido.',
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'value.string' => 'El valor debe ser una cadena de texto válida.',
            'value.email' => 'Ingresa un correo electrónico válido.',
            'value.integer' => 'El valor debe ser un número entero válido.',
            'value.boolean' => 'El valor debe ser verdadero o falso.',
            'value.array' => 'El valor debe ser un objeto JSON válido.',
            'value.*.country_code.required' => 'El código de país es obligatorio en cada número.',
            'value.*.country_code.regex' => 'El código de país debe tener un formato válido (ej. +504).',
            'value.*.number.required' => 'El número telefónico es obligatorio.',
            'value.*.number.regex' => 'El número telefónico debe contener entre 6 y 15 dígitos numéricos.',
            'file.image' => 'El archivo seleccionado debe ser una imagen válida (JPG, PNG o WebP).',
            'file.file' => 'Debes seleccionar un archivo válido.',
            'file.max' => 'El archivo supera el tamaño máximo permitido.',
        ];
    }
}
