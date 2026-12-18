<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Prequalification;
use App\Models\User;
use App\Support\PrequalificationPresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Display the consolidated customers directory grouped by DNI with linked properties/projects.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Prequalification::class);

        $search = trim((string) $request->input('search', ''));

        $customers = Customer::query()
            ->with([
                'prequalifications' => fn ($query) => $query
                    ->with(['property:id,name,slug,property_type', 'project:id,name,slug'])
                    ->latest('id'),
            ])
            ->withCount('prequalifications')
            ->latest('updated_at')
            ->get()
            ->map(fn (Customer $customer): array => PrequalificationPresenter::customerToArray($customer))
            ->values()
            ->all();

        $stats = [
            'total_customers' => Customer::query()->count(),
            'repeat_customers' => Customer::query()->has('prequalifications', '>=', 2)->count(),
            'total_prequalifications' => Prequalification::query()->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/customers/index', [
            'customers' => $customers,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
            ],
            'can' => [
                'manage' => $user?->hasPermission('precalificaciones', 'manage') ?? false,
            ],
        ]);
    }
}
