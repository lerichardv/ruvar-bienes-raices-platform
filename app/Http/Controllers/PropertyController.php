<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Properties\SavePropertyAction;
use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Http\Requests\Properties\StorePropertyRequest;
use App\Http\Requests\Properties\UpdatePropertyRequest;
use App\Models\Property;
use App\Models\User;
use App\Support\PropertyPresenter;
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
        Gate::authorize('viewAny', Property::class);

        $search = trim((string) $request->input('search', ''));
        $listingType = (string) $request->input('listing_type', 'all');
        $status = (string) $request->input('status', 'all');
        $currency = (string) $request->input('currency', 'all');

        $properties = Property::query()
            ->with('images')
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
            ->latest('id')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $allPropertiesQuery = Property::query();

        $stats = [
            'total' => (clone $allPropertiesQuery)->count(),
            'for_sale' => (clone $allPropertiesQuery)->forSale()->count(),
            'for_rent' => (clone $allPropertiesQuery)->forRent()->count(),
            'active' => (clone $allPropertiesQuery)->active()->count(),
            'archived' => Property::onlyTrashed()->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('properties/index', [
            'properties' => $properties,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'listing_type' => $listingType,
                'status' => $status,
                'currency' => $currency,
            ],
            'can' => [
                'manage' => $user?->hasPermission('propiedades', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a newly created property.
     */
    public function store(StorePropertyRequest $request, SavePropertyAction $action): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $rawImages = $request->file('images');
        /** @var list<UploadedFile> $uploadedImages */
        $uploadedImages = is_array($rawImages)
            ? array_values($rawImages)
            : ($rawImages !== null ? [$rawImages] : []);

        $action->execute(
            validated: $request->validated(),
            newImages: $uploadedImages,
            actor: $actor,
        );

        return redirect()->route('properties.index')
            ->with('success', 'Propiedad creada exitosamente.');
    }

    /**
     * Update the specified property.
     */
    public function update(UpdatePropertyRequest $request, Property $property, SavePropertyAction $action): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $rawImages = $request->file('images');
        /** @var list<UploadedFile> $uploadedImages */
        $uploadedImages = is_array($rawImages)
            ? array_values($rawImages)
            : ($rawImages !== null ? [$rawImages] : []);

        $action->execute(
            validated: $request->validated(),
            newImages: $uploadedImages,
            actor: $actor,
            property: $property,
        );

        return redirect()->route('properties.index')
            ->with('success', 'Propiedad actualizada exitosamente.');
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

        $property->delete();

        return redirect()->route('properties.index')
            ->with('success', 'Propiedad archivada correctamente. Puedes restaurarla o eliminarla desde Archivadas.');
    }
}
