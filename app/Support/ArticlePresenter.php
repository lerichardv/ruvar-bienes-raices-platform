<?php

declare(strict_types=1);

namespace App\Support;

use App\Enums\CommentStatus;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ArticleComment;
use App\Models\AuthorProfile;
use Illuminate\Support\Facades\Storage;

final class ArticlePresenter
{
    /**
     * Format an Article model for dashboard or public views.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Article $article, bool $includeContent = false): array
    {
        $categories = $article->relationLoaded('categories')
            ? $article->categories
                ->map(fn (ArticleCategory $cat): array => [
                    'id' => $cat->id,
                    'name' => $cat->name,
                    'slug' => $cat->slug,
                ])
                ->values()
                ->all()
            : [];

        $authorProfile = null;
        if ($article->relationLoaded('author') && $article->author !== null) {
            $profile = $article->author->relationLoaded('authorProfile')
                ? $article->author->authorProfile
                : null;

            $authorProfile = [
                'id' => $article->author->id,
                'name' => $article->author->name,
                'slug' => $profile?->slug,
                'profession' => $profile?->profession,
                'company' => $profile?->company,
                'avatar_url' => $profile?->avatar_path ? Storage::url($profile->avatar_path) : null,
            ];
        }

        return [
            'id' => $article->id,
            'author_id' => $article->author_id,
            'author' => $authorProfile,
            'title' => $article->title,
            'slug' => $article->slug,
            'short_description' => $article->short_description,
            'content' => $includeContent ? $article->content : null,
            'featured_image_url' => $article->featured_image ? Storage::url($article->featured_image) : null,
            'status' => $article->status->value,
            'status_label' => $article->status->label(),
            'categories' => $categories,
            'category_ids' => array_column($categories, 'id'),
            'comments_count' => $article->comments_count ?? 0,
            'published_at' => $article->published_at?->format('d/m/Y'),
            'published_at_human' => $article->published_at?->diffForHumans(),
            'created_at' => $article->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'deleted_at' => $article->deleted_at?->format('d/m/Y H:i'),
        ];
    }

    /**
     * Format an AuthorProfile with its User info for dashboard and public author profile.
     *
     * @return array<string, mixed>
     */
    public static function authorToArray(AuthorProfile $profile): array
    {
        return [
            'id' => $profile->id,
            'user_id' => $profile->user_id,
            'name' => $profile->user?->name ?? '',
            'email' => $profile->user?->email ?? '',
            'slug' => $profile->slug,
            'avatar_url' => $profile->avatar_path ? Storage::url($profile->avatar_path) : null,
            'profession' => $profile->profession,
            'company' => $profile->company,
            'phone' => $profile->phone,
            'public_email' => $profile->public_email,
            'bio' => $profile->bio,
            'facebook_url' => $profile->facebook_url,
            'instagram_url' => $profile->instagram_url,
            'linkedin_url' => $profile->linkedin_url,
            'x_url' => $profile->x_url,
            'whatsapp' => $profile->whatsapp,
            'is_active' => $profile->is_active,
            'articles_count' => $profile->articles_count ?? 0,
        ];
    }

    /**
     * Format an ArticleComment for public threaded display or dashboard moderation.
     *
     * @return array<string, mixed>
     */
    public static function commentToArray(ArticleComment $comment, bool $onlyApprovedReplies = false): array
    {
        $replies = [];
        if ($comment->relationLoaded('replies')) {
            $replies = $comment->replies
                ->filter(fn (ArticleComment $reply): bool => ! $onlyApprovedReplies || $reply->status === CommentStatus::Approved)
                ->map(fn (ArticleComment $reply): array => self::commentToArray($reply, $onlyApprovedReplies))
                ->values()
                ->all();
        }

        return [
            'id' => $comment->id,
            'article_id' => $comment->article_id,
            'parent_id' => $comment->parent_id,
            'name' => $comment->name,
            'email' => $comment->email,
            'message' => $comment->message,
            'status' => $comment->status->value,
            'status_label' => $comment->status->label(),
            'created_at' => $comment->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'created_at_human' => $comment->created_at?->diffForHumans() ?? 'Reciente',
            'article' => $comment->relationLoaded('article') && $comment->article !== null
                ? [
                    'id' => $comment->article->id,
                    'title' => $comment->article->title,
                    'slug' => $comment->article->slug,
                ]
                : null,
            'replies' => $replies,
        ];
    }
}
