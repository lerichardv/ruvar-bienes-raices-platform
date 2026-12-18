<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\ArticleStatus;
use App\Http\Requests\Blog\StoreArticleRequest;
use App\Http\Requests\Blog\UpdateArticleRequest;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\User;
use App\Services\Media\ImageOptimizationService;
use App\Support\ArticlePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    /**
     * Display the dashboard listing of articles.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Article::class);

        /** @var User $user */
        $user = $request->user();
        $isRestrictedEditor = ! $user->isAdmin() && ($user->hasRole('editor-articulos') || $user->hasRole('editor'));

        $articlesQuery = Article::query()
            ->with(['author.authorProfile', 'categories'])
            ->withCount('comments')
            ->when($isRestrictedEditor, fn ($query) => $query->where('author_id', $user->id))
            ->latest('id');

        $articles = $articlesQuery
            ->get()
            ->map(fn (Article $article): array => ArticlePresenter::toArray($article, includeContent: true))
            ->values()
            ->all();

        $categories = ArticleCategory::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug'])
            ->map(fn (ArticleCategory $cat): array => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
            ])
            ->values()
            ->all();

        $statsQuery = Article::query()->when($isRestrictedEditor, fn ($q) => $q->where('author_id', $user->id));

        return Inertia::render('dashboard/blog/articles/index', [
            'articles' => $articles,
            'categories' => $categories,
            'archivedCount' => Article::onlyTrashed()->when($isRestrictedEditor, fn ($q) => $q->where('author_id', $user->id))->count(),
            'stats' => [
                'total' => (clone $statsQuery)->count(),
                'published' => (clone $statsQuery)->where('status', ArticleStatus::Published)->count(),
                'draft' => (clone $statsQuery)->where('status', ArticleStatus::Draft)->count(),
                'unpublished' => (clone $statsQuery)->where('status', ArticleStatus::Unpublished)->count(),
            ],
            'can' => [
                'manage' => $user->hasPermission('articulos', 'manage'),
            ],
        ]);
    }

    /**
     * Store a newly created article.
     */
    public function store(StoreArticleRequest $request): RedirectResponse
    {
        Gate::authorize('create', Article::class);

        /** @var User $user */
        $user = $request->user();
        $validated = $request->validated();

        $slug = $this->resolveUniqueSlug((string) ($validated['slug'] ?? ''), (string) $validated['title']);
        $status = ArticleStatus::from((string) $validated['status']);

        $featuredPath = null;
        if ($request->hasFile('featured_image')) {
            $featuredPath = $this->imageOptimizer->optimizeAndStore(
                $request->file('featured_image'),
                'articles',
                'public',
            );
        }

        $article = Article::query()->create([
            'author_id' => $user->id,
            'title' => trim((string) $validated['title']),
            'slug' => $slug,
            'short_description' => trim((string) $validated['short_description']),
            'content' => (string) $validated['content'],
            'featured_image' => $featuredPath,
            'status' => $status,
            'published_at' => $status === ArticleStatus::Published ? now() : null,
        ]);

        $article->categories()->sync($validated['category_ids'] ?? []);

        return redirect()->back()
            ->with('success', 'Artículo guardado correctamente.');
    }

    /**
     * Update an existing article.
     */
    public function update(UpdateArticleRequest $request, Article $article): RedirectResponse
    {
        Gate::authorize('update', $article);

        $validated = $request->validated();
        $slug = $this->resolveUniqueSlug((string) ($validated['slug'] ?? ''), (string) $validated['title'], $article->id);
        $status = ArticleStatus::from((string) $validated['status']);

        if ($request->boolean('remove_featured_image') && $article->featured_image) {
            Storage::disk('public')->delete($article->featured_image);
            $article->featured_image = null;
        }

        if ($request->hasFile('featured_image')) {
            if ($article->featured_image) {
                Storage::disk('public')->delete($article->featured_image);
            }
            $article->featured_image = $this->imageOptimizer->optimizeAndStore(
                $request->file('featured_image'),
                'articles',
                'public',
            );
        }

        $article->title = trim((string) $validated['title']);
        $article->slug = $slug;
        $article->short_description = trim((string) $validated['short_description']);
        $article->content = (string) $validated['content'];
        $article->status = $status;

        if ($status === ArticleStatus::Published && $article->published_at === null) {
            $article->published_at = now();
        }

        $article->save();
        $article->categories()->sync($validated['category_ids'] ?? []);

        return redirect()->back()
            ->with('success', 'Artículo actualizado correctamente.');
    }

    /**
     * Toggle publish/unpublish status on an article.
     */
    public function toggleStatus(Request $request, Article $article): RedirectResponse
    {
        Gate::authorize('update', $article);

        $nextStatus = $article->status === ArticleStatus::Published
            ? ArticleStatus::Unpublished
            : ArticleStatus::Published;

        $article->status = $nextStatus;
        if ($nextStatus === ArticleStatus::Published && $article->published_at === null) {
            $article->published_at = now();
        }
        $article->save();

        return redirect()->back()
            ->with('success', "Artículo marcado como {$nextStatus->label()}.");
    }

    /**
     * Archive (soft-delete) an article before permanent deletion.
     */
    public function destroy(Article $article): RedirectResponse
    {
        Gate::authorize('delete', $article);

        $article->delete();

        return redirect()->back()
            ->with('success', 'Artículo archivado correctamente.');
    }

    private function resolveUniqueSlug(string $rawSlug, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($rawSlug !== '' ? $rawSlug : $title);
        if ($base === '') {
            $base = 'articulo';
        }

        $candidate = $base;
        $suffix = 2;

        while (
            Article::withTrashed()
                ->where('slug', $candidate)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $candidate = "{$base}-{$suffix}";
            $suffix++;
        }

        return $candidate;
    }
}
