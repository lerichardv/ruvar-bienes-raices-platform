<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\PropertyRequestStatus;
use App\Http\Requests\PropertyRequests\StorePropertyRequestRequest;
use App\Http\Requests\PropertyRequests\UpdatePropertyRequestRequest;
use App\Mail\NewPropertyRequestAdminMail;
use App\Models\PropertyRequest;
use App\Models\Setting;
use App\Models\User;
use App\Support\PropertyRequestPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PropertyRequestController extends Controller
{
    /**
     * Display the dashboard management screen for incoming property requests.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PropertyRequest::class);

        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $listingType = (string) $request->input('listing_type', 'all');
        $propertyType = (string) $request->input('property_type', 'all');
        $assignedTo = (string) $request->input('assigned_to', 'all');

        $propertyRequests = PropertyRequest::query()
            ->with([
                'assignedAgent:id,name,email',
                'followUps.author:id,name,email',
            ])
            ->withCount('followUps')
            ->latest('id')
            ->get()
            ->map(fn (PropertyRequest $item): array => PropertyRequestPresenter::toArray($item))
            ->values()
            ->all();

        $agents = User::query()
            ->orderBy('name')
            ->get(['id', 'name', 'email'])
            ->map(fn (User $agent): array => [
                'id' => $agent->id,
                'name' => $agent->name,
                'email' => $agent->email,
            ])
            ->values()
            ->all();

        $baseQuery = PropertyRequest::query();

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'new' => (clone $baseQuery)->where('status', PropertyRequestStatus::New)->count(),
            'in_follow_up' => (clone $baseQuery)
                ->whereIn('status', [PropertyRequestStatus::Contacted, PropertyRequestStatus::InFollowUp])
                ->count(),
            'qualified' => (clone $baseQuery)->where('status', PropertyRequestStatus::Qualified)->count(),
            'overdue' => (clone $baseQuery)
                ->whereNotNull('next_follow_up_at')
                ->where('next_follow_up_at', '<', now())
                ->whereNotIn('status', [PropertyRequestStatus::Qualified, PropertyRequestStatus::Closed])
                ->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/property-requests/index', [
            'requests' => $propertyRequests,
            'agents' => $agents,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'listing_type' => $listingType,
                'property_type' => $propertyType,
                'assigned_to' => $assignedTo,
            ],
            'can' => [
                'manage' => $user?->hasPermission('solicitudes', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a newly submitted public property listing request.
     */
    public function store(StorePropertyRequestRequest $request): RedirectResponse
    {
        $payload = $request->safe()->only([
            'property_type',
            'listing_type',
            'name',
            'phone',
            'email',
            'location',
            'message',
        ]);

        $propertyRequest = PropertyRequest::query()->create([
            ...$payload,
            'status' => PropertyRequestStatus::New,
        ]);

        $notificationEmail = Setting::notificationEmail();

        if ($notificationEmail !== null) {
            try {
                Mail::to($notificationEmail)->send(new NewPropertyRequestAdminMail($propertyRequest));
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return redirect()->back()
            ->with('success', '¡Gracias! Hemos recibido tu solicitud. Un asesor de RUVAR Bienes Raíces te contactará pronto.');
    }

    /**
     * Update the status, assigned advisor, or next follow-up date for a request.
     */
    public function update(UpdatePropertyRequestRequest $request, PropertyRequest $propertyRequest): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        $propertyRequest->fill([
            'status' => $validated['status'],
            'assigned_to' => $validated['assigned_to'] ?? null,
            'next_follow_up_at' => $validated['next_follow_up_at'] ?? null,
            'updated_by' => $actor->id,
        ]);
        $propertyRequest->save();

        return redirect()->back()
            ->with('success', 'Solicitud actualizada correctamente.');
    }

    /**
     * Archive (soft-delete) the specified property request.
     */
    public function destroy(PropertyRequest $propertyRequest): RedirectResponse
    {
        Gate::authorize('delete', $propertyRequest);

        $propertyRequest->delete();

        return redirect()->back()
            ->with('success', 'Solicitud archivada correctamente.');
    }
}
