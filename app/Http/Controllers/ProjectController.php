<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Projects\SaveProjectAction;
use App\Actions\Projects\SyncProjectPropertiesAction;
use App\Http\Requests\Projects\StoreProjectRequest;
use App\Http\Requests\Projects\SyncProjectPropertiesRequest;
use App\Http\Requests\Projects\UpdateProjectRequest;
use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use App\Support\GalleryImageSyncer;
use App\Support\ProjectPresenter;
use App\Support\PropertyPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /**
     * Display the active/inactive projects management screen.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Project::class);

        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');

        $projects = Project::query()
            ->with(['images', 'properties.images', 'faqs'])
            ->withCount('properties')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nested) use ($search): void {
                    $nested->where('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->when(in_array($status, ['active', 'inactive'], true), function ($query) use ($status): void {
                $query->where('is_active', $status === 'active');
            })
            ->latest('id')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toArray($project))
            ->values()
            ->all();

        $availableProperties = Property::query()
            ->with(['images', 'project.images'])
            ->latest('id')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $allProjectsQuery = Project::query();

        $stats = [
            'total' => (clone $allProjectsQuery)->count(),
            'active' => (clone $allProjectsQuery)->active()->count(),
            'assigned_properties' => Property::query()->whereNotNull('project_id')->count(),
            'unassigned_properties' => Property::query()->whereNull('project_id')->count(),
            'archived' => Project::onlyTrashed()->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/projects/index', [
            'projects' => $projects,
            'availableProperties' => $availableProperties,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'can' => [
                'manage' => $user?->hasPermission('proyectos', 'manage') ?? false,
                'manage_properties' => $user?->hasPermission('propiedades', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Display the public catalog page listing all active projects.
     */
    public function publicIndex(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $projects = Project::query()
            ->active()
            ->with(['images'])
            ->withCount([
                'properties' => function ($query): void {
                    $query->active();
                },
            ])
            ->latest('id')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toArray($project))
            ->values()
            ->all();

        return Inertia::render('projects/index', [
            'projects' => $projects,
            'filters' => [
                'search' => $search,
            ],
        ])->withViewData([
            'metaTitle' => 'Proyectos Inmobiliarios - Ruvar Bienes Raíces',
            'metaDescription' => 'Explora todos los proyectos residenciales y desarrollos inmobiliarios exclusivos de RUVAR Bienes Raíces.',
            'metaImage' => asset('images/og-ruvar.jpg'),
        ]);
    }

    /**
     * Display the public SEO-enabled detail view for a project and its active properties.
     */
    public function show(Request $request, Project $project): Response
    {
        /** @var User|null $user */
        $user = $request->user();
        $canViewInactive = $user?->hasPermission('proyectos', 'view') ?? false;

        if (! $project->is_active && ! $canViewInactive) {
            abort(404);
        }

        $project->load([
            'images',
            'faqs',
            'properties' => function ($query): void {
                $query->active()
                    ->with(['images', 'project.images'])
                    ->latest('id');
            },
        ])->loadCount([
            'properties' => function ($query): void {
                $query->active();
            },
        ]);

        $presentedProject = ProjectPresenter::toArray($project);
        $presentedProperties = $project->properties
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $metaDescription = (string) $presentedProject['seo_description'];
        $metaImage = $presentedProject['seo_image_url'] ?? asset('images/og-ruvar.jpg');

        return Inertia::render('projects/show', [
            'project' => $presentedProject,
            'properties' => $presentedProperties,
        ])->withViewData([
            'metaTitle' => "{$project->name} - Ruvar Bienes Raíces",
            'metaDescription' => $metaDescription,
            'metaImage' => $metaImage,
        ]);
    }

    /**
     * Store a newly created project.
     */
    public function store(StoreProjectRequest $request, SaveProjectAction $action): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $rawImages = $request->file('images');
        /** @var list<UploadedFile> $uploadedImages */
        $uploadedImages = is_array($rawImages)
            ? array_values($rawImages)
            : ($rawImages !== null ? [$rawImages] : []);

        $rawVideos = $request->file('videos');
        /** @var list<UploadedFile> $uploadedVideos */
        $uploadedVideos = is_array($rawVideos)
            ? array_values($rawVideos)
            : ($rawVideos !== null ? [$rawVideos] : []);

        $rawThumbs = $request->file('video_thumbnails');
        /** @var array<string, UploadedFile> $uploadedThumbnails */
        $uploadedThumbnails = is_array($rawThumbs)
            ? array_filter($rawThumbs, static fn (mixed $file): bool => $file instanceof UploadedFile)
            : [];

        $action->execute(
            validated: $request->validated(),
            newImages: $uploadedImages,
            actor: $actor,
            newVideos: $uploadedVideos,
            videoThumbnails: $uploadedThumbnails,
        );

        return redirect()->route('projects.index')
            ->with('success', 'Proyecto creado exitosamente.');
    }

    /**
     * Update the specified project.
     */
    public function update(UpdateProjectRequest $request, Project $project, SaveProjectAction $action): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $rawImages = $request->file('images');
        /** @var list<UploadedFile> $uploadedImages */
        $uploadedImages = is_array($rawImages)
            ? array_values($rawImages)
            : ($rawImages !== null ? [$rawImages] : []);

        $rawVideos = $request->file('videos');
        /** @var list<UploadedFile> $uploadedVideos */
        $uploadedVideos = is_array($rawVideos)
            ? array_values($rawVideos)
            : ($rawVideos !== null ? [$rawVideos] : []);

        $rawThumbs = $request->file('video_thumbnails');
        /** @var array<string, UploadedFile> $uploadedThumbnails */
        $uploadedThumbnails = is_array($rawThumbs)
            ? array_filter($rawThumbs, static fn (mixed $file): bool => $file instanceof UploadedFile)
            : [];

        $action->execute(
            validated: $request->validated(),
            newImages: $uploadedImages,
            actor: $actor,
            project: $project,
            newVideos: $uploadedVideos,
            videoThumbnails: $uploadedThumbnails,
        );

        return redirect()->route('projects.index')
            ->with('success', 'Proyecto actualizado exitosamente.');
    }

    /**
     * Synchronize the properties assigned to a project.
     */
    public function syncProperties(
        SyncProjectPropertiesRequest $request,
        Project $project,
        SyncProjectPropertiesAction $action,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();
        $propertyIds = GalleryImageSyncer::extractIntList($request->validated('property_ids'));

        $action->execute($project, $propertyIds, $actor);

        return redirect()->back()
            ->with('success', 'Propiedades del proyecto actualizadas correctamente.');
    }

    /**
     * Toggle the active/inactive status of a project.
     */
    public function toggleStatus(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        /** @var User|null $actor */
        $actor = $request->user();

        $project->is_active = ! $project->is_active;
        $project->updated_by = $actor?->id;
        $project->save();

        $statusLabel = $project->is_active ? 'activado' : 'desactivado';

        return redirect()->back()
            ->with('success', "El proyecto ha sido {$statusLabel} correctamente.");
    }

    /**
     * Archive (soft-delete) the specified project.
     */
    public function destroy(Project $project): RedirectResponse
    {
        Gate::authorize('delete', $project);

        $project->delete();

        return redirect()->route('projects.index')
            ->with('success', 'Proyecto archivado correctamente. Puedes restaurarlo o eliminarlo desde Archivados.');
    }
}
