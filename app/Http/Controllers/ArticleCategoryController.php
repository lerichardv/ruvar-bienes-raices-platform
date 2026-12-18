<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ArticleCategoryController extends Controller
{
    /**
     * Display the blog categories management page.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Article::class);

        $categories = ArticleCategory::query()
            ->withCount('articles')
            ->orderBy('name')
            ->get()
            ->map(fn (ArticleCategory $cat): array => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'description' => $cat->description,
                'articles_count' => $cat->articles_count,
            ])
            ->values()
            ->all();

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/blog/categories/index', [
            'categories' => $categories,
            'can' => [
                'manage' => $user?->hasPermission('articulos', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a new blog category.
     */
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Article::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:300'],
        ]);

        $baseSlug = Str::slug((string) $validated['name']) ?: 'categoria';
        $slug = $baseSlug;
        $suffix = 2;
        while (ArticleCategory::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        ArticleCategory::query()->create([
            'name' => trim((string) $validated['name']),
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
        ]);

        return redirect()->back()
            ->with('success', 'Categoría creada correctamente.');
    }

    /**
     * Update an existing blog category.
     */
    public function update(Request $request, ArticleCategory $articleCategory): RedirectResponse
    {
        Gate::authorize('create', Article::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:120', Rule::unique('article_categories', 'slug')->ignore($articleCategory->id)],
            'description' => ['nullable', 'string', 'max:300'],
        ]);

        $articleCategory->name = trim((string) $validated['name']);
        if (! empty($validated['slug'])) {
            $articleCategory->slug = Str::slug((string) $validated['slug']);
        }
        $articleCategory->description = $validated['description'] ?? null;
        $articleCategory->save();

        return redirect()->back()
            ->with('success', 'Categoría actualizada correctamente.');
    }

    /**
     * Delete a blog category.
     */
    public function destroy(ArticleCategory $articleCategory): RedirectResponse
    {
        Gate::authorize('create', Article::class);

        $articleCategory->delete();

        return redirect()->back()
            ->with('success', 'Categoría eliminada correctamente.');
    }
}
