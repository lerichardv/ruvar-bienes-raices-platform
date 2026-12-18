<?php

declare(strict_types=1);

namespace App\Http\Requests\Blog;

use App\Models\AuthorProfile;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAuthorRequest extends FormRequest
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
        /** @var AuthorProfile $authorProfile */
        $authorProfile = $this->route('authorProfile');

        return [
            'user_id' => [
                'required',
                'integer',
                'exists:users,id',
                Rule::unique('author_profiles', 'user_id')->ignore($authorProfile->id),
            ],
            'profession' => ['required', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:150'],
            'phone_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:phone_number'],
            'phone_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
            'public_email' => ['nullable', 'email:rfc', 'max:180'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'avatar' => ['nullable', 'image', 'max:51200'],
            'remove_avatar' => ['nullable', 'boolean'],
            'facebook_url' => ['nullable', 'url:http,https', 'max:255'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:255'],
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            'x_url' => ['nullable', 'url:http,https', 'max:255'],
            'whatsapp_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:whatsapp_number'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
