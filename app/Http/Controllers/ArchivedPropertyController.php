<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Properties\ForceDeletePropertyAction;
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
        Gate::authorize('viewAny', Property::class);

        $search = trim((string) $request->input('search', ''));

        $properties = Property::onlyTrashed()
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

        return Inertia::render('dashboard/properties/archived', [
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

        $property->restore();

        return redirect()->route('properties.archived')
            ->with('success', 'Propiedad restaurada exitosamente.');
    }

    /**
     * Permanently delete an archived property and its stored images.
     */
    public function destroy(Property $property, ForceDeletePropertyAction $action): RedirectResponse
    {
        Gate::authorize('forceDelete', $property);

        $action->execute($property);

        return redirect()->route('properties.archived')
            ->with('success', 'Propiedad eliminada permanentemente del sistema.');
    }
}
