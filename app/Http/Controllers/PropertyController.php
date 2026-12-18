<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Properties\SavePropertyAction;
use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Http\Requests\Properties\StorePropertyRequest;
use App\Http\Requests\Properties\UpdatePropertyRequest;
use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use App\Support\ProjectPresenter;
use App\Support\PropertyPresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    /**
     * Display the active/inactive properties management screen.
     */
    public function index(Request $request): Response
    {
        return $this->renderManagementIndex($request, PropertyType::Property, 'dashboard/properties/index');
    }

    /**
     * Display the active/inactive commercial locales management screen.
     */
    public function localesIndex(Request $request): Response
    {
        return $this->renderManagementIndex($request, PropertyType::Local, 'dashboard/locales/index');
    }

    /**
     * Build the management index response scoped to a property type.
     */
    private function renderManagementIndex(Request $request, PropertyType $propertyType, string $component): Response
    {
        Gate::authorize('viewAny', Property::class);

        $search = trim((string) $request->input('search', ''));
        $listingType = (string) $request->input('listing_type', 'all');
        $status = (string) $request->input('status', 'all');
        $currency = (string) $request->input('currency', 'all');
        $projectFilter = (string) $request->input('project_id', 'all');

        $properties = Property::query()
            ->ofType($propertyType)
            ->with(['images', 'project.images'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%");
            })
            ->when(in_array($listingType, [PropertyListingType::Sale->value, PropertyListingType::Rent->value], true), function ($query) use ($listingType): void {
                $query->where('listing_type', $listingType);
            })
            ->when(in_array($status, ['active', 'inactive'], true), function ($query) use ($status): void {
                $query->where('is_active', $status === 'active');
            })
            ->when(in_array($currency, [PropertyCurrency::Usd->value, PropertyCurrency::Hnl->value], true), function ($query) use ($currency): void {
                $query->where('currency', $currency);
            })
            ->when($projectFilter === 'none', function ($query): void {
                $query->whereNull('project_id');
            })
            ->when(ctype_digit($projectFilter) && (int) $projectFilter > 0, function ($query) use ($projectFilter): void {
                $query->where('project_id', (int) $projectFilter);
            })
            ->latest('id')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $projects = Project::query()
            ->with('images')
            ->orderBy('name')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toOption($project))
            ->values()
            ->all();

        $allPropertiesQuery = Property::query()->ofType($propertyType);

        $stats = [
            'total' => (clone $allPropertiesQuery)->count(),
            'for_sale' => (clone $allPropertiesQuery)->forSale()->count(),
            'for_rent' => (clone $allPropertiesQuery)->forRent()->count(),
            'active' => (clone $allPropertiesQuery)->active()->count(),
            'archived' => Property::onlyTrashed()->ofType($propertyType)->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render($component, [
            'properties' => $properties,
            'projects' => $projects,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'listing_type' => $listingType,
                'status' => $status,
                'currency' => $currency,
                'project_id' => $projectFilter,
            ],
            'can' => [
                'manage' => $user?->hasPermission('propiedades', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Display the public catalog page listing all active properties.
     */
    public function publicIndex(Request $request): Response
    {
        return $this->renderPublicCatalog($request, PropertyType::Property);
    }

    /**
     * Display the public catalog page listing all active commercial locales.
     */
    public function publicLocalesIndex(Request $request): Response
    {
        return $this->renderPublicCatalog($request, PropertyType::Local);
    }

    /**
     * Build the public catalog response scoped to a property type.
     */
    private function renderPublicCatalog(Request $request, PropertyType $propertyType): Response
    {
        $search = trim((string) $request->input('search', ''));
        $listingType = (string) $request->input('listing_type', 'all');
        $currency = (string) $request->input('currency', 'all');
        $projectId = (string) $request->input('project_id', 'all');

        $properties = Property::query()
            ->active()
            ->ofType($propertyType)
            ->with(['images', 'project.images'])
            ->latest('id')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $projects = Project::query()
            ->active()
            ->with('images')
            ->orderBy('name')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toOption($project))
            ->values()
            ->all();

        $isLocal = $propertyType === PropertyType::Local;

        return Inertia::render('properties/index', [
            'properties' => $properties,
            'projects' => $projects,
            'catalogType' => $propertyType->value,
            'filters' => [
                'search' => $search,
                'listing_type' => $listingType,
                'currency' => $currency,
                'project_id' => $projectId,
            ],
        ])->withViewData([
            'metaTitle' => $isLocal
                ? 'Catálogo de Locales Comerciales - Ruvar Bienes Raíces'
                : 'Catálogo de Propiedades - Ruvar Bienes Raíces',
            'metaDescription' => $isLocal
                ? 'Explora todos los locales comerciales en venta y alquiler de RUVAR Bienes Raíces.'
                : 'Explora todas las propiedades en venta y alquiler de RUVAR Bienes Raíces.',
            'metaImage' => asset('images/og-ruvar.jpg'),
        ]);
    }

    /**
     * Display the public SEO-enabled detail view for a property.
     */
    public function show(Request $request, Property $property): Response
    {
        /** @var User|null $user */
        $user = $request->user();
        $canViewInactive = $user?->hasPermission('propiedades', 'view') ?? false;

        if (! $property->is_active && ! $canViewInactive) {
            abort(404);
        }

        $property->load(['images', 'project.images']);
        $presented = PropertyPresenter::toArray($property);

        $similarProperties = Property::query()
            ->active()
            ->ofType($property->property_type)
            ->where('id', '!=', $property->id)
            ->with(['images', 'project.images'])
            ->when($property->project_id !== null, function ($query) use ($property): void {
                $query->orderByRaw('CASE WHEN project_id = ? THEN 0 ELSE 1 END', [$property->project_id]);
            })
            ->orderByRaw('CASE WHEN listing_type = ? THEN 0 ELSE 1 END', [$property->listing_type->value])
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(fn (Property $item): array => PropertyPresenter::toArray($item))
            ->values()
            ->all();

        $metaTitle = "{$property->name} - Ruvar Bienes Raíces";
        $metaDescription = (string) $presented['seo_description'];
        $metaImage = $presented['seo_image_url'] ?? asset('images/og-ruvar.jpg');

        return Inertia::render('properties/show', [
            'property' => $presented,
            'similarProperties' => $similarProperties,
        ])->withViewData([
            'metaTitle' => $metaTitle,
            'metaDescription' => $metaDescription,
            'metaImage' => $metaImage,
        ]);
    }

    /**
     * Store a newly created property.
     */
    public function store(StorePropertyRequest $request, SavePropertyAction $action): RedirectResponse|JsonResponse
    {
        return $this->storeByType($request, $action, PropertyType::Property);
    }

    /**
     * Store a newly created commercial local.
     */
    public function storeLocal(StorePropertyRequest $request, SavePropertyAction $action): RedirectResponse|JsonResponse
    {
        return $this->storeByType($request, $action, PropertyType::Local);
    }

    /**
     * Persist a newly created property or local.
     */
    private function storeByType(
        StorePropertyRequest $request,
        SavePropertyAction $action,
        PropertyType $propertyType,
    ): RedirectResponse|JsonResponse {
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

        $validated = $request->validated();
        $validated['property_type'] = $propertyType->value;

        $property = $action->execute(
            validated: $validated,
            newImages: $uploadedImages,
            actor: $actor,
            newVideos: $uploadedVideos,
            videoThumbnails: $uploadedThumbnails,
        );

        $isLocal = $propertyType === PropertyType::Local;
        $message = $isLocal ? 'Local creado exitosamente.' : 'Propiedad creada exitosamente.';

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'property' => PropertyPresenter::toArray($property),
            ], 201);
        }

        return redirect()->route($isLocal ? 'locales.index' : 'properties.index')
            ->with('success', $message);
    }

    /**
     * Update the specified property.
     */
    public function update(UpdatePropertyRequest $request, Property $property, SavePropertyAction $action): RedirectResponse
    {
        return $this->updateByType($request, $property, $action, PropertyType::Property);
    }

    /**
     * Update the specified commercial local.
     */
    public function updateLocal(UpdatePropertyRequest $request, Property $property, SavePropertyAction $action): RedirectResponse
    {
        return $this->updateByType($request, $property, $action, PropertyType::Local);
    }

    /**
     * Persist updates to an existing property or local.
     */
    private function updateByType(
        UpdatePropertyRequest $request,
        Property $property,
        SavePropertyAction $action,
        PropertyType $propertyType,
    ): RedirectResponse {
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

        $validated = $request->validated();
        $validated['property_type'] = $propertyType->value;

        $action->execute(
            validated: $validated,
            newImages: $uploadedImages,
            actor: $actor,
            property: $property,
            newVideos: $uploadedVideos,
            videoThumbnails: $uploadedThumbnails,
        );

        $isLocal = $propertyType === PropertyType::Local;

        return redirect()->route($isLocal ? 'locales.index' : 'properties.index')
            ->with('success', $isLocal ? 'Local actualizado exitosamente.' : 'Propiedad actualizada exitosamente.');
    }

    /**
     * Assign or unassign the project for a property.
     */
    public function assignProject(Request $request, Property $property): RedirectResponse
    {
        Gate::authorize('update', $property);

        $rawProjectId = $request->input('project_id');
        $normalizedProjectId = is_scalar($rawProjectId) && trim((string) $rawProjectId) !== '' && $rawProjectId !== 'none'
            ? (int) $rawProjectId
            : null;

        $request->merge(['project_id' => $normalizedProjectId]);

        $validated = $request->validate([
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
        ], [
            'project_id.exists' => 'El proyecto seleccionado no existe.',
        ]);

        /** @var User|null $actor */
        $actor = $request->user();

        $property->project_id = $validated['project_id'];
        $property->deleted_project_name = null;
        $property->updated_by = $actor?->id;
        $property->save();

        $message = $property->project_id !== null
            ? 'Propiedad asignada al proyecto correctamente.'
            : 'Propiedad desvinculada del proyecto correctamente.';

        return redirect()->back()->with('success', $message);
    }

    /**
     * Toggle the active/inactive status of a property.
     */
    public function toggleStatus(Request $request, Property $property): RedirectResponse
    {
        Gate::authorize('update', $property);

        /** @var User|null $actor */
        $actor = $request->user();

        $property->is_active = ! $property->is_active;
        $property->updated_by = $actor?->id;
        $property->save();

        $statusLabel = $property->is_active ? 'activada' : 'desactivada';

        return redirect()->back()
            ->with('success', "La propiedad ha sido {$statusLabel} correctamente.");
    }

    /**
     * Archive (soft-delete) the specified property.
     */
    public function destroy(Property $property): RedirectResponse
    {
        Gate::authorize('delete', $property);

        $isLocal = $property->property_type === PropertyType::Local;
        $property->delete();

        return redirect()->route($isLocal ? 'locales.index' : 'properties.index')
            ->with(
                'success',
                $isLocal
                    ? 'Local archivado correctamente. Puedes restaurarlo o eliminarlo desde Archivados.'
                    : 'Propiedad archivada correctamente. Puedes restaurarla o eliminarla desde Archivadas.',
            );
    }
}
