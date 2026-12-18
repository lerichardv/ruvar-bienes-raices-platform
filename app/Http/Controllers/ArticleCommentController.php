<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\CommentStatus;
use App\Models\ArticleComment;
use App\Models\User;
use App\Support\ArticlePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ArticleCommentController extends Controller
{
    /**
     * Display the dashboard comment moderation queue.
     */
    public function index(Request $request): Response
    {
        $comments = ArticleComment::query()
            ->with(['article:id,title,slug', 'replies'])
            ->latest('id')
            ->get()
            ->map(fn (ArticleComment $comment): array => ArticlePresenter::commentToArray($comment))
            ->values()
            ->all();

        $baseQuery = ArticleComment::query();

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/blog/comments/index', [
            'comments' => $comments,
            'stats' => [
                'total' => (clone $baseQuery)->count(),
                'pending' => (clone $baseQuery)->where('status', CommentStatus::Pending)->count(),
                'approved' => (clone $baseQuery)->where('status', CommentStatus::Approved)->count(),
                'rejected' => (clone $baseQuery)->where('status', CommentStatus::Rejected)->count(),
            ],
            'can' => [
                'manage' => $user?->hasPermission('comentarios', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Approve a comment for public display.
     */
    public function approve(Request $request, ArticleComment $comment): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $comment->status = CommentStatus::Approved;
        $comment->moderated_by = $actor->id;
        $comment->moderated_at = Carbon::now();
        $comment->save();

        return redirect()->back()
            ->with('success', 'Comentario aprobado y publicado.');
    }

    /**
     * Reject (deny) a comment from public display.
     */
    public function reject(Request $request, ArticleComment $comment): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $comment->status = CommentStatus::Rejected;
        $comment->moderated_by = $actor->id;
        $comment->moderated_at = Carbon::now();
        $comment->save();

        return redirect()->back()
            ->with('success', 'Comentario rechazado.');
    }

    /**
     * Post an approved admin/staff reply directly to a comment.
     */
    public function reply(Request $request, ArticleComment $comment): RedirectResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:2', 'max:2000'],
        ]);

        /** @var User $actor */
        $actor = $request->user();

        if ($comment->status === CommentStatus::Pending) {
            $comment->status = CommentStatus::Approved;
            $comment->moderated_by = $actor->id;
            $comment->moderated_at = Carbon::now();
            $comment->save();
        }

        ArticleComment::query()->create([
            'article_id' => $comment->article_id,
            'parent_id' => $comment->parent_id ?? $comment->id,
            'name' => $actor->name,
            'email' => $actor->email,
            'message' => trim((string) $validated['message']),
            'status' => CommentStatus::Approved,
            'moderated_by' => $actor->id,
            'moderated_at' => Carbon::now(),
        ]);

        return redirect()->back()
            ->with('success', 'Respuesta publicada correctamente.');
    }

    /**
     * Delete a comment.
     */
    public function destroy(ArticleComment $comment): RedirectResponse
    {
        $comment->delete();

        return redirect()->back()
            ->with('success', 'Comentario eliminado.');
    }
}
