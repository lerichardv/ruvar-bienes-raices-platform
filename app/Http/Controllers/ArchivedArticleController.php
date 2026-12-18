<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\User;
use App\Support\ArticlePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ArchivedArticleController extends Controller
{
    /**
     * Display the listing of archived (soft-deleted) articles.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Article::class);

        /** @var User $user */
        $user = $request->user();
        $isRestrictedEditor = ! $user->isAdmin() && ($user->hasRole('editor-articulos') || $user->hasRole('editor'));

        $articles = Article::onlyTrashed()
            ->with(['author.authorProfile', 'categories'])
            ->when($isRestrictedEditor, fn ($query) => $query->where('author_id', $user->id))
            ->latest('deleted_at')
            ->get()
            ->map(fn (Article $article): array => ArticlePresenter::toArray($article))
            ->values()
            ->all();

        return Inertia::render('dashboard/blog/articles/archived', [
            'articles' => $articles,
            'can' => [
                'manage' => $user->hasPermission('articulos', 'manage'),
            ],
        ]);
    }

    /**
     * Restore an archived article.
     */
    public function restore(Article $article): RedirectResponse
    {
        Gate::authorize('restore', $article);

        $article->restore();

        return redirect()->back()
            ->with('success', 'Artículo restaurado correctamente.');
    }

    /**
     * Permanently delete an archived article.
     */
    public function destroy(Article $article): RedirectResponse
    {
        Gate::authorize('forceDelete', $article);

        if ($article->featured_image) {
            Storage::disk('public')->delete($article->featured_image);
        }

        $article->forceDelete();

        return redirect()->back()
            ->with('success', 'Artículo eliminado permanentemente.');
    }
}
