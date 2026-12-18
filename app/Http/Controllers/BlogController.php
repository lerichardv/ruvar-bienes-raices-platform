<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\CommentStatus;
use App\Http\Requests\Blog\StoreArticleCommentRequest;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ArticleComment;
use App\Models\AuthorProfile;
use App\Support\ArticlePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    /**
     * Display the public blog listing with category filtering and search.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('q', ''));
        $categorySlug = trim((string) $request->input('categoria', ''));

        $articles = Article::query()
            ->published()
            ->with(['author.authorProfile', 'categories'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($sub) use ($search): void {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('short_description', 'like', "%{$search}%");
                });
            })
            ->when($categorySlug !== '', function ($query) use ($categorySlug): void {
                $query->whereHas('categories', fn ($catQuery) => $catQuery->where('slug', $categorySlug));
            })
            ->latest('published_at')
            ->latest('id')
            ->get()
            ->map(fn (Article $article): array => ArticlePresenter::toArray($article))
            ->values()
            ->all();

        $categories = ArticleCategory::query()
            ->withCount(['articles' => fn ($query) => $query->published()])
            ->orderBy('name')
            ->get()
            ->map(fn (ArticleCategory $cat): array => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'articles_count' => $cat->articles_count,
            ])
            ->values()
            ->all();

        return Inertia::render('blog/index', [
            'articles' => $articles,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'categoria' => $categorySlug,
            ],
        ]);
    }

    /**
     * Display a published article with its author card and approved threaded comments.
     */
    public function show(Article $article): Response
    {
        abort_unless($article->status->value === 'published', 404);

        $article->load(['author.authorProfile', 'categories']);

        $comments = ArticleComment::query()
            ->where('article_id', $article->id)
            ->whereNull('parent_id')
            ->where('status', CommentStatus::Approved)
            ->with([
                'replies' => fn ($query) => $query
                    ->where('status', CommentStatus::Approved)
                    ->orderBy('id'),
            ])
            ->latest('id')
            ->get()
            ->map(fn (ArticleComment $comment): array => ArticlePresenter::commentToArray($comment, onlyApprovedReplies: true))
            ->values()
            ->all();

        $relatedArticles = Article::query()
            ->published()
            ->where('id', '!=', $article->id)
            ->with(['author.authorProfile', 'categories'])
            ->latest('published_at')
            ->limit(3)
            ->get()
            ->map(fn (Article $item): array => ArticlePresenter::toArray($item))
            ->values()
            ->all();

        return Inertia::render('blog/show', [
            'article' => ArticlePresenter::toArray($article, includeContent: true),
            'comments' => $comments,
            'relatedArticles' => $relatedArticles,
        ]);
    }

    /**
     * Store a guest comment or direct reply on a published article (pending moderation).
     */
    public function storeComment(StoreArticleCommentRequest $request, Article $article): RedirectResponse
    {
        abort_unless($article->status->value === 'published', 404);

        $validated = $request->validated();
        $parentId = $validated['parent_id'] ?? null;

        if ($parentId !== null) {
            $parentComment = ArticleComment::query()
                ->where('id', $parentId)
                ->where('article_id', $article->id)
                ->firstOrFail();

            $parentId = $parentComment->parent_id ?? $parentComment->id;
        }

        ArticleComment::query()->create([
            'article_id' => $article->id,
            'parent_id' => $parentId,
            'name' => trim((string) $validated['name']),
            'email' => trim((string) $validated['email']),
            'message' => trim((string) $validated['message']),
            'status' => CommentStatus::Pending,
        ]);

        return redirect()->back()
            ->with('success', 'Tu comentario ha sido enviado y está pendiente de moderación.');
    }

    /**
     * Display a public author profile page with their bio, social links, and published articles.
     */
    public function showAuthor(AuthorProfile $authorProfile): Response
    {
        abort_unless($authorProfile->is_active, 404);

        $authorProfile->load('user');

        $articles = Article::query()
            ->published()
            ->where('author_id', $authorProfile->user_id)
            ->with(['author.authorProfile', 'categories'])
            ->latest('published_at')
            ->get()
            ->map(fn (Article $article): array => ArticlePresenter::toArray($article))
            ->values()
            ->all();

        return Inertia::render('blog/author', [
            'author' => ArticlePresenter::authorToArray($authorProfile),
            'articles' => $articles,
        ]);
    }
}
