<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Banks\StoreBankRequest;
use App\Http\Requests\Banks\UpdateBankRequest;
use App\Models\Bank;
use App\Models\FinancialCalculation;
use App\Models\User;
use App\Services\Media\ImageOptimizationService;
use App\Support\BankPresenter;
use App\Support\FinancialCalculationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BankController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    /**
     * Display the dashboard Financial Calculator management screen (Banks & Rates + Calculations History).
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Bank::class);

        $banks = Bank::query()
            ->withCount('calculations')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Bank $bank): array => BankPresenter::toArray($bank))
            ->values()
            ->all();

        $calculations = FinancialCalculation::query()
            ->with([
                'property:id,name,slug',
                'bank:id,name',
                'user:id,name',
            ])
            ->latest('id')
            ->limit(250)
            ->get()
            ->map(fn (FinancialCalculation $item): array => FinancialCalculationPresenter::toArray($item))
            ->values()
            ->all();

        $activeBanksQuery = Bank::query()->active();
        $calculationsBase = FinancialCalculation::query();

        $stats = [
            'total_banks' => Bank::query()->count(),
            'active_banks' => (clone $activeBanksQuery)->count(),
            'average_rate' => round((float) ((clone $activeBanksQuery)->avg('annual_interest_rate') ?? 0), 2),
            'total_calculations' => (clone $calculationsBase)->count(),
            'property_calculations' => (clone $calculationsBase)->whereNotNull('property_id')->count(),
            'custom_rate_calculations' => (clone $calculationsBase)->where('is_custom_rate', true)->count(),
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/calculator/index', [
            'banks' => $banks,
            'calculations' => $calculations,
            'stats' => $stats,
            'can' => [
                'manage' => $user?->hasPermission('calculadora', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a newly created bank with its reference mortgage rate.
     */
    public function store(StoreBankRequest $request): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        $logoPath = null;
        $logoFile = $request->file('logo');
        if ($logoFile instanceof UploadedFile) {
            $logoPath = $this->imageOptimizer->optimizeAndStore($logoFile, 'banks/logos', 'public');
        }

        Bank::query()->create([
            'name' => (string) $validated['name'],
            'slug' => $this->generateUniqueSlug((string) $validated['name']),
            'logo_path' => $logoPath,
            'logo_disk' => 'public',
            'annual_interest_rate' => (float) $validated['annual_interest_rate'],
            'min_down_payment_percent' => (float) $validated['min_down_payment_percent'],
            'default_term_years' => (int) $validated['default_term_years'],
            'max_term_years' => (int) $validated['max_term_years'],
            'notes' => $validated['notes'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) $validated['is_active'],
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        return redirect()->back()
            ->with('success', 'Banco registrado correctamente.');
    }

    /**
     * Update an existing bank and its reference rate.
     */
    public function update(UpdateBankRequest $request, Bank $bank): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        $logoPath = $bank->logo_path;
        $logoFile = $request->file('logo');

        if ($logoFile instanceof UploadedFile) {
            $this->deleteStoredLogo($bank);
            $logoPath = $this->imageOptimizer->optimizeAndStore($logoFile, 'banks/logos', 'public');
        } elseif ((bool) ($validated['clear_logo'] ?? false)) {
            $this->deleteStoredLogo($bank);
            $logoPath = null;
        }

        $bank->fill([
            'name' => (string) $validated['name'],
            'logo_path' => $logoPath,
            'logo_disk' => 'public',
            'annual_interest_rate' => (float) $validated['annual_interest_rate'],
            'min_down_payment_percent' => (float) $validated['min_down_payment_percent'],
            'default_term_years' => (int) $validated['default_term_years'],
            'max_term_years' => (int) $validated['max_term_years'],
            'notes' => $validated['notes'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => (bool) $validated['is_active'],
            'updated_by' => $actor->id,
        ]);
        $bank->save();

        return redirect()->back()
            ->with('success', 'Banco actualizado correctamente.');
    }

    /**
     * Toggle the active status of a bank.
     */
    public function toggleStatus(Request $request, Bank $bank): RedirectResponse
    {
        Gate::authorize('update', $bank);

        /** @var User|null $actor */
        $actor = $request->user();

        $bank->is_active = ! $bank->is_active;
        $bank->updated_by = $actor?->id;
        $bank->save();

        $statusLabel = $bank->is_active ? 'activado' : 'desactivado';

        return redirect()->back()
            ->with('success', "El banco ha sido {$statusLabel} correctamente.");
    }

    /**
     * Archive (soft-delete) a bank.
     */
    public function destroy(Bank $bank): RedirectResponse
    {
        Gate::authorize('delete', $bank);

        $bank->delete();

        return redirect()->back()
            ->with('success', 'Banco eliminado correctamente.');
    }

    /**
     * Generate a unique slug for a new bank (including soft-deleted records).
     */
    private function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base !== '' ? $base : 'banco';
        $counter = 2;

        while (Bank::withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    /**
     * Remove a bank's previously uploaded logo from storage if stored on disk.
     */
    private function deleteStoredLogo(Bank $bank): void
    {
        if ($bank->logo_path !== null && $bank->logo_path !== '' && $bank->logo_disk !== 'asset') {
            Storage::disk($bank->logo_disk ?: 'public')->delete($bank->logo_path);
        }
    }
}
