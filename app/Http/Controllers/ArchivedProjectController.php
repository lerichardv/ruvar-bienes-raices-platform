<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Projects\ForceDeleteProjectAction;
use App\Models\Project;
use App\Models\User;
use App\Support\ProjectPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ArchivedProjectController extends Controller
{
    /**
     * Display the listing of archived (soft-deleted) projects.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Project::class);

        $search = trim((string) $request->input('search', ''));

        $projects = Project::onlyTrashed()
            ->with(['images', 'properties.images'])
            ->withCount('properties')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            })
            ->latest('deleted_at')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toArray($project))
            ->values()
            ->all();

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/projects/archived', [
            'projects' => $projects,
            'filters' => [
                'search' => $search,
            ],
            'can' => [
                'manage' => $user?->hasPermission('proyectos', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Restore an archived project back to active management.
     */
    public function restore(Project $project): RedirectResponse
    {
        Gate::authorize('restore', $project);

        $project->restore();

        return redirect()->route('projects.archived')
            ->with('success', 'Proyecto restaurado exitosamente.');
    }

    /**
     * Permanently delete an archived project and its stored images.
     */
    public function destroy(Project $project, ForceDeleteProjectAction $action): RedirectResponse
    {
        Gate::authorize('forceDelete', $project);

        $action->execute($project);

        return redirect()->route('projects.archived')
            ->with('success', 'Proyecto eliminado permanentemente del sistema.');
    }
}
