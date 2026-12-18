<?php

declare(strict_types=1);

namespace App\Http\Requests\Blog;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreArticleCommentRequest extends FormRequest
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
            'parent_id' => ['nullable', 'integer', 'exists:article_comments,id'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:180'],
            'message' => ['required', 'string', 'min:3', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tu nombre es obligatorio.',
            'email.required' => 'Tu correo electrónico es obligatorio.',
            'email.email' => 'Ingresa un correo electrónico válido.',
            'message.required' => 'Escribe tu comentario.',
            'message.min' => 'El comentario debe tener al menos 3 caracteres.',
        ];
    }
}
