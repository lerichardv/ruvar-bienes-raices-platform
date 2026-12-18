<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\IncomeType;
use App\Enums\PrequalificationStatus;
use App\Http\Requests\Prequalifications\StorePrequalificationRequest;
use App\Http\Requests\Prequalifications\UpdatePrequalificationRequest;
use App\Mail\PrequalificationReceivedMail;
use App\Models\Customer;
use App\Models\Prequalification;
use App\Models\Setting;
use App\Models\User;
use App\Support\PrequalificationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PrequalificationController extends Controller
{
    /**
     * Display the dashboard management screen for loan prequalifications.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Prequalification::class);

        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');

        $prequalifications = Prequalification::query()
            ->with([
                'customer.prequalifications' => fn ($query) => $query
                    ->with(['property:id,name,slug,property_type', 'project:id,name,slug'])
                    ->latest('id'),
                'property:id,name,slug,property_type,price,currency',
                'project:id,name,slug,location',
                'responder:id,name,email',
                'assignedAgent:id,name,email',
            ])
            ->latest('id')
            ->get()
            ->map(fn (Prequalification $item): array => PrequalificationPresenter::toArray($item))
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

        $baseQuery = Prequalification::query();

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'pending' => (clone $baseQuery)->where('status', PrequalificationStatus::Pending)->count(),
            'in_review' => (clone $baseQuery)->where('status', PrequalificationStatus::InReview)->count(),
            'approved' => (clone $baseQuery)->where('status', PrequalificationStatus::Approved)->count(),
            'responded' => (clone $baseQuery)->whereNotNull('responded_at')->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/prequalifications/index', [
            'prequalifications' => $prequalifications,
            'agents' => $agents,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'can' => [
                'manage' => $user?->hasPermission('precalificaciones', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a newly submitted public prequalification request and consolidate customer by DNI.
     */
    public function store(StorePrequalificationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $normalizedDni = Customer::normalizeDni((string) $validated['dni']);
        $incomeType = IncomeType::from((string) $validated['income_type']);
        $employmentTenure = $incomeType === IncomeType::Job
            ? trim((string) ($validated['employment_tenure'] ?? ''))
            : null;

        /** @var Prequalification $prequalification */
        $prequalification = DB::transaction(function () use ($validated, $normalizedDni, $incomeType, $employmentTenure): Prequalification {
            $customer = Customer::query()->withTrashed()->where('dni', $normalizedDni)->first();

            $customerAttributes = [
                'dni' => $normalizedDni,
                'name' => trim((string) $validated['name']),
                'email' => trim((string) $validated['email']),
                'phone' => trim((string) $validated['phone']),
                'city' => trim((string) $validated['city']),
                'income_type' => $incomeType,
                'income_value' => $validated['income_value'],
                'employment_tenure' => $employmentTenure !== '' ? $employmentTenure : null,
            ];

            if ($customer !== null) {
                if ($customer->trashed()) {
                    $customer->restore();
                }

                $customer->fill($customerAttributes);
                $customer->save();
            } else {
                $customer = Customer::query()->create($customerAttributes);
            }

            return Prequalification::query()->create([
                'customer_id' => $customer->id,
                'property_id' => $validated['property_id'] ?? null,
                'project_id' => $validated['project_id'] ?? null,
                'city' => $customerAttributes['city'],
                'income_type' => $incomeType,
                'income_value' => $validated['income_value'],
                'employment_tenure' => $customerAttributes['employment_tenure'],
                'status' => PrequalificationStatus::Pending,
            ]);
        });

        $prequalification->load(['customer', 'property', 'project']);
        $contactMap = Setting::publicContactMap();

        try {
            Mail::to($prequalification->customer->email)->send(new PrequalificationReceivedMail(
                prequalification: $prequalification,
                replyToAddress: $contactMap['email'] ?? null,
                contactPhone: $contactMap['phone'] ?? null,
            ));
        } catch (Throwable $exception) {
            report($exception);
        }

        return redirect()->back()
            ->with('success', 'Tu solicitud de precalificación ha sido recibida. Te hemos enviado un correo de confirmación.');
    }

    /**
     * Update status, assigned agent, or draft admin response for a prequalification.
     */
    public function update(UpdatePrequalificationRequest $request, Prequalification $prequalification): RedirectResponse
    {
        Gate::authorize('update', $prequalification);

        $validated = $request->validated();

        $prequalification->status = PrequalificationStatus::from((string) $validated['status']);
        $prequalification->assigned_to = $validated['assigned_to'] ?? null;

        if (array_key_exists('admin_response', $validated)) {
            $responseText = trim((string) ($validated['admin_response'] ?? ''));
            $prequalification->admin_response = $responseText !== '' ? $responseText : null;
        }

        $prequalification->save();

        return redirect()->back()
            ->with('success', 'Precalificación actualizada correctamente.');
    }

    /**
     * Archive (soft-delete) a prequalification from the dashboard.
     */
    public function destroy(Prequalification $prequalification): RedirectResponse
    {
        Gate::authorize('delete', $prequalification);

        $prequalification->delete();

        return redirect()->back()
            ->with('success', 'Precalificación archivada correctamente.');
    }
}
