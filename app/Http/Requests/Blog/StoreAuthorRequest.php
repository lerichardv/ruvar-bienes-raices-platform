<?php

declare(strict_types=1);

namespace App\Http\Requests\Blog;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreAuthorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'user_id' => ['required', 'integer', 'exists:users,id', 'unique:author_profiles,user_id'],
            'profession' => ['required', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:150'],
            'phone_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:phone_number'],
            'phone_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
            'public_email' => ['nullable', 'email:rfc', 'max:180'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'avatar' => ['nullable', 'image', 'max:51200'],
            'facebook_url' => ['nullable', 'url:http,https', 'max:255'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:255'],
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            'x_url' => ['nullable', 'url:http,https', 'max:255'],
            'whatsapp_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:whatsapp_number'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'user_id.required' => 'Debes seleccionar un usuario existente.',
            'user_id.unique' => 'Este usuario ya tiene un perfil de autor asignado.',
        ];
    }
}
