<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Properties\ForceDeletePropertyAction;
use App\Enums\PropertyType;
use App\Models\Property;
use App\Models\User;
use App\Support\PropertyPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ArchivedPropertyController extends Controller
{
    /**
     * Display the listing of archived (soft-deleted) properties.
     */
    public function index(Request $request): Response
    {
        return $this->renderArchivedIndex($request, PropertyType::Property, 'dashboard/properties/archived');
    }

    /**
     * Display the listing of archived (soft-deleted) commercial locales.
     */
    public function localesIndex(Request $request): Response
    {
        return $this->renderArchivedIndex($request, PropertyType::Local, 'dashboard/locales/archived');
    }

    /**
     * Build the archived index response scoped to a property type.
     */
    private function renderArchivedIndex(Request $request, PropertyType $propertyType, string $component): Response
    {
        Gate::authorize('viewAny', Property::class);

        $search = trim((string) $request->input('search', ''));

        $properties = Property::onlyTrashed()
            ->ofType($propertyType)
            ->with(['images', 'project.images'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%");
            })
            ->latest('deleted_at')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render($component, [
            'properties' => $properties,
            'filters' => [
                'search' => $search,
            ],
            'can' => [
                'manage' => $user?->hasPermission('propiedades', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Restore an archived property back to active management.
     */
    public function restore(Property $property): RedirectResponse
    {
        Gate::authorize('restore', $property);

        $isLocal = $property->property_type === PropertyType::Local;
        $property->restore();

        return redirect()->route($isLocal ? 'locales.archived' : 'properties.archived')
            ->with('success', $isLocal ? 'Local restaurado exitosamente.' : 'Propiedad restaurada exitosamente.');
    }

    /**
     * Permanently delete an archived property and its stored images.
     */
    public function destroy(Property $property, ForceDeletePropertyAction $action): RedirectResponse
    {
        Gate::authorize('forceDelete', $property);

        $isLocal = $property->property_type === PropertyType::Local;
        $action->execute($property);

        return redirect()->route($isLocal ? 'locales.archived' : 'properties.archived')
            ->with(
                'success',
                $isLocal
                    ? 'Local eliminado permanentemente del sistema.'
                    : 'Propiedad eliminada permanentemente del sistema.',
            );
    }
}
