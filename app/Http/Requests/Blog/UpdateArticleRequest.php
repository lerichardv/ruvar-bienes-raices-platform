<?php

declare(strict_types=1);

namespace App\Http\Requests\Blog;

use App\Enums\ArticleStatus;
use App\Models\Article;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateArticleRequest extends FormRequest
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
        /** @var Article $article */
        $article = $this->route('article');

        return [
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220', Rule::unique('articles', 'slug')->ignore($article->id)],
            'short_description' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'featured_image' => [
                $article->featured_image === null ? 'required' : 'nullable',
                'image',
                'max:51200',
            ],
            'status' => ['required', Rule::enum(ArticleStatus::class)],
            'category_ids' => ['nullable', 'array'],
            'category_ids.*' => ['integer', 'exists:article_categories,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'featured_image.required' => 'La imagen destacada es obligatoria.',
            'featured_image.image' => 'El archivo debe ser una imagen válida.',
            'featured_image.max' => 'La imagen destacada no debe superar los 50 MB.',
        ];
    }
}
