<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\PropertyCurrency;
use App\Http\Requests\Calculator\StoreFinancialCalculationRequest;
use App\Models\Bank;
use App\Models\FinancialCalculation;
use App\Models\Property;
use App\Support\BankPresenter;
use App\Support\FinancialCalculationPresenter;
use App\Support\MortgageCalculator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FinancialCalculatorController extends Controller
{
    /**
     * Display the public Financial Calculator page.
     */
    public function index(Request $request): Response
    {
        $banks = Bank::query()
            ->active()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Bank $bank): array => BankPresenter::toArray($bank))
            ->values()
            ->all();

        $properties = Property::query()
            ->active()
            ->forSale()
            ->with(['images', 'project:id,name,location'])
            ->latest('id')
            ->get()
            ->map(function (Property $property): array {
                $cover = $property->images->firstWhere('is_cover', true) ?? $property->images->first();
                $effectivePrice = $property->has_deal && $property->deal_price !== null
                    ? (float) $property->deal_price
                    : (float) $property->price;

                return [
                    'id' => $property->id,
                    'name' => $property->name,
                    'slug' => $property->slug,
                    'currency' => $property->currency->value,
                    'currency_symbol' => $property->currency->symbol(),
                    'price' => (float) $property->price,
                    'effective_price' => $effectivePrice,
                    'has_deal' => $property->has_deal && $property->deal_price !== null,
                    'location' => $property->address ?: $property->project?->location,
                    'project_name' => $property->project?->name,
                    'cover_image_url' => $cover?->url,
                ];
            })
            ->values()
            ->all();

        $sessionId = $request->session()->getId();

        $history = FinancialCalculation::query()
            ->where('session_id', $sessionId)
            ->with(['property:id,name,slug', 'bank:id,name'])
            ->latest('id')
            ->limit(10)
            ->get()
            ->map(fn (FinancialCalculation $item): array => FinancialCalculationPresenter::toArray($item))
            ->values()
            ->all();

        $initialPropertySlug = is_string($request->query('propiedad'))
            ? trim($request->query('propiedad'))
            : null;

        return Inertia::render('calculator/index', [
            'banks' => $banks,
            'properties' => $properties,
            'history' => $history,
            'initialPropertySlug' => $initialPropertySlug !== '' ? $initialPropertySlug : null,
        ])->withViewData([
            'metaTitle' => 'Calculadora Financiera - Ruvar Bienes Raíces',
            'metaDescription' => 'Estima tu cuota hipotecaria mensual seleccionando una propiedad de RUVAR o ingresando un monto manual con tasas bancarias o personalizadas.',
            'metaImage' => asset('images/og-ruvar.jpg'),
        ]);
    }

    /**
     * Compute and persist a financial calculation into the history table.
     */
    public function store(StoreFinancialCalculationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $property = isset($validated['property_id'])
            ? Property::query()->active()->find((int) $validated['property_id'])
            : null;

        $isCustomRate = (bool) $validated['is_custom_rate'];
        $bank = (! $isCustomRate && isset($validated['bank_id']))
            ? Bank::query()->active()->find((int) $validated['bank_id'])
            : null;

        if ($bank === null) {
            $isCustomRate = true;
        }

        $annualRate = $bank !== null
            ? (float) $bank->annual_interest_rate
            : (float) $validated['annual_interest_rate'];

        $computed = MortgageCalculator::calculate(
            propertyPrice: (float) $validated['property_price'],
            downPaymentPercent: (float) $validated['down_payment_percent'],
            annualInterestRate: $annualRate,
            termYears: (int) $validated['term_years'],
        );

        FinancialCalculation::query()->create([
            'property_id' => $property?->id,
            'property_name_snapshot' => $property?->name,
            'bank_id' => $bank?->id,
            'bank_name_snapshot' => $bank !== null ? $bank->name : 'Tasa personalizada',
            'is_custom_rate' => $isCustomRate,
            'currency' => PropertyCurrency::from((string) $validated['currency']),
            'property_price' => $computed['property_price'],
            'down_payment_percent' => $computed['down_payment_percent'],
            'down_payment_amount' => $computed['down_payment_amount'],
            'loan_amount' => $computed['loan_amount'],
            'annual_interest_rate' => $computed['annual_interest_rate'],
            'term_years' => $computed['term_years'],
            'monthly_payment' => $computed['monthly_payment'],
            'total_payment' => $computed['total_payment'],
            'total_interest' => $computed['total_interest'],
            'user_id' => $request->user()?->id,
            'session_id' => $request->session()->getId(),
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back();
    }

    /**
     * Delete a calculation record from the dashboard history.
     */
    public function destroy(FinancialCalculation $financialCalculation): RedirectResponse
    {
        Gate::authorize('delete', $financialCalculation);

        $financialCalculation->delete();

        return redirect()->back()
            ->with('success', 'Registro de cálculo eliminado correctamente.');
    }
}
