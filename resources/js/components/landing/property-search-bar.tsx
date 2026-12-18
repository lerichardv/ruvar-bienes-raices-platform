import { router } from "@inertiajs/react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { BudgetRangePicker } from "@/components/landing/budget-range-picker";
import { CityCombobox } from "@/components/landing/city-combobox";
import { RuvarButton, RuvarSurface } from "@/components/public";
import {
    buildSearchQueryParams,
    DEFAULT_SEARCH_FILTERS,
    type PublicSearchFilters,
    SEARCH_BEDROOM_OPTIONS,
    SEARCH_LISTING_TYPE_OPTIONS,
    SEARCH_PROPERTY_TYPE_OPTIONS,
    SEARCH_SORT_OPTIONS,
    type SearchCurrency,
    type SearchListingType,
    type SearchPropertyType,
    type SearchSort,
} from "@/lib/search";
import type { PropertyCurrency } from "@/types/real-estate";

interface PropertySearchBarProps {
    variant?: "hero" | "page";
    initialFilters?: Partial<PublicSearchFilters>;
    locationSuggestions?: string[];
    onSearchStart?: () => void;
}

export function PropertySearchBar({
    variant = "hero",
    initialFilters,
    onSearchStart,
}: PropertySearchBarProps) {
    const idPrefix = useId();
    const isHero = variant === "hero";

    const mergedInitial: PublicSearchFilters = useMemo(
        () => ({
            ...DEFAULT_SEARCH_FILTERS,
            ...initialFilters,
        }),
        [initialFilters],
    );

    const [query, setQuery] = useState(mergedInitial.q);
    const [propertyType, setPropertyType] = useState<SearchPropertyType>(mergedInitial.type);
    const [listingType, setListingType] = useState<SearchListingType>(
        mergedInitial.listing_type ?? "all",
    );
    const [currency, setCurrency] = useState<SearchCurrency>(mergedInitial.currency);
    const [budgetCurrency, setBudgetCurrency] = useState<PropertyCurrency>(
        mergedInitial.currency === "HNL" ? "HNL" : "USD",
    );
    const [minPrice, setMinPrice] = useState<string>(
        mergedInitial.min_price !== null ? String(mergedInitial.min_price) : "",
    );
    const [maxPrice, setMaxPrice] = useState<string>(
        mergedInitial.max_price !== null ? String(mergedInitial.max_price) : "",
    );
    const [bedrooms, setBedrooms] = useState<string>(
        mergedInitial.bedrooms !== null ? String(mergedInitial.bedrooms) : "",
    );
    const [sort, setSort] = useState<SearchSort>(mergedInitial.sort);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setQuery(mergedInitial.q);
        setPropertyType(mergedInitial.type);
        setListingType(mergedInitial.listing_type ?? "all");
        setCurrency(mergedInitial.currency);
        if (mergedInitial.currency === "USD" || mergedInitial.currency === "HNL") {
            setBudgetCurrency(mergedInitial.currency);
        }
        setMinPrice(mergedInitial.min_price !== null ? String(mergedInitial.min_price) : "");
        setMaxPrice(mergedInitial.max_price !== null ? String(mergedInitial.max_price) : "");
        setBedrooms(mergedInitial.bedrooms !== null ? String(mergedInitial.bedrooms) : "");
        setSort(mergedInitial.sort);
    }, [mergedInitial]);

    const activeBudgetCurrency: PropertyCurrency =
        currency === "HNL" ? "HNL" : currency === "USD" ? "USD" : budgetCurrency;

    const parsedMin =
        minPrice.trim() !== "" && !Number.isNaN(Number(minPrice)) ? Number(minPrice) : null;
    const parsedMax =
        maxPrice.trim() !== "" && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : null;

    const budgetError =
        parsedMin !== null && parsedMax !== null && parsedMin >= parsedMax
            ? "El presupuesto mínimo debe ser menor que el máximo."
            : null;

    const handleBudgetCurrencySwitch = (nextCurrency: PropertyCurrency) => {
        if (nextCurrency === activeBudgetCurrency) {
            return;
        }
        setBudgetCurrency(nextCurrency);
        if (!isHero) {
            setCurrency(nextCurrency);
        }
        setMinPrice("");
        setMaxPrice("");
    };

    const handlePageCurrencyChange = (nextCurrency: SearchCurrency) => {
        setCurrency(nextCurrency);
        if (nextCurrency === "USD" || nextCurrency === "HNL") {
            if (nextCurrency !== budgetCurrency) {
                setBudgetCurrency(nextCurrency);
                setMinPrice("");
                setMaxPrice("");
            }
        }
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (budgetError) {
            return;
        }

        const hasBudget = parsedMin !== null || parsedMax !== null;
        const resolvedCurrency: SearchCurrency = isHero
            ? hasBudget
                ? activeBudgetCurrency
                : "all"
            : currency !== "all"
              ? currency
              : hasBudget
                ? activeBudgetCurrency
                : "all";

        const params = buildSearchQueryParams({
            q: query,
            type: propertyType,
            listing_type: listingType,
            currency: resolvedCurrency,
            min_price: parsedMin,
            max_price: parsedMax,
            exclusive: false,
            bedrooms: !isHero && bedrooms !== "" ? Number(bedrooms) : null,
            scope: !isHero ? mergedInitial.scope : "all",
            sort: !isHero ? sort : "relevance",
        });

        onSearchStart?.();

        router.get("/search", params, {
            preserveState: !isHero,
            preserveScroll: !isHero,
            replace: !isHero,
            onStart: () => setIsSubmitting(true),
            onFinish: () => setIsSubmitting(false),
        });
    };

    const locationInputId = `${idPrefix}-location`;
    const typeSelectId = `${idPrefix}-type`;
    const minPriceSelectId = `${idPrefix}-min-price`;
    const maxPriceSelectId = `${idPrefix}-max-price`;
    const currencySelectId = `${idPrefix}-currency`;
    const bedroomsSelectId = `${idPrefix}-bedrooms`;
    const sortSelectId = `${idPrefix}-sort`;

    return (
        <RuvarSurface
            chamfer={isHero ? "14px" : "14px"}
            className={
                isHero ? "bg-white/20 shadow-2xl shadow-black/65" : "shadow-lg shadow-black/30"
            }
            innerClassName={
                isHero ? "bg-[#0a1324]/90 p-4 backdrop-blur-xl sm:px-5 sm:py-4" : "p-5 sm:p-6"
            }
        >
            <form
                role="search"
                aria-label="Búsqueda de propiedades y proyectos"
                onSubmit={handleSubmit}
            >
                {/* Header (Compact Hero Variant) */}
                {isHero && (
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <h2 className="text-sm font-bold uppercase tracking-tight text-white sm:text-base">
                                Búsqueda de Propiedades
                            </h2>
                            <p className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 md:block">
                                Encuentra tu próximo hogar en zonas exclusivas
                            </p>
                        </div>

                        {/* Compact Currency Switcher for Budget Dropdowns */}
                        <div
                            role="group"
                            aria-label="Moneda para rangos de presupuesto"
                            className="inline-flex w-fit items-center gap-0.5 border border-white/12 bg-[#060b16]/90 p-0.5"
                        >
                            {(["USD", "HNL"] as const).map((code) => {
                                const isActive = activeBudgetCurrency === code;
                                return (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => handleBudgetCurrencySwitch(code)}
                                        aria-pressed={isActive}
                                        className={`cursor-pointer px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] transition-colors ${
                                            isActive
                                                ? "bg-white text-[#060b16]"
                                                : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        {code === "USD" ? "USD ($)" : "HNL (L)"}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Primary 4-Column Filter Row */}
                <div
                    className={
                        isHero
                            ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
                            : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                    }
                >
                    {/* 1. Ciudad */}
                    <div className={isHero ? "space-y-1" : "space-y-2"}>
                        <label
                            htmlFor={locationInputId}
                            className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${
                                isHero ? "text-[10px]" : "text-[11px]"
                            }`}
                        >
                            Ciudad
                        </label>
                        <CityCombobox
                            id={locationInputId}
                            value={query}
                            onChange={setQuery}
                            compact={isHero}
                        />
                    </div>

                    {/* 2. Tipo de Propiedad */}
                    <div className={isHero ? "space-y-1" : "space-y-2"}>
                        <label
                            htmlFor={typeSelectId}
                            className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${
                                isHero ? "text-[10px]" : "text-[11px]"
                            }`}
                        >
                            Tipo de Propiedad
                        </label>
                        <div className="relative">
                            <select
                                id={typeSelectId}
                                value={propertyType}
                                onChange={(e) =>
                                    setPropertyType(e.target.value as SearchPropertyType)
                                }
                                className={`w-full cursor-pointer appearance-none border border-white/15 bg-[#060b16]/90 pl-3 pr-9 font-medium text-white transition-colors focus:border-sky-400/70 focus:outline-hidden ${
                                    isHero ? "h-10 text-xs sm:text-sm" : "h-12 text-sm"
                                }`}
                            >
                                {SEARCH_PROPERTY_TYPE_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                aria-hidden="true"
                                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                            />
                        </div>
                    </div>

                    {/* 3 & 4. Presupuesto Mín. y Máx. + Slider */}
                    <BudgetRangePicker
                        minId={minPriceSelectId}
                        maxId={maxPriceSelectId}
                        currency={activeBudgetCurrency}
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        onMinChange={setMinPrice}
                        onMaxChange={setMaxPrice}
                        error={budgetError}
                        compact={isHero}
                    />
                </div>

                {/* Secondary Refinement Row (/search page variant) */}
                {!isHero && (
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                            <SlidersHorizontal className="size-3.5 text-sky-400" />
                            <span>Refinar:</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor={currencySelectId}
                                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
                            >
                                Moneda
                            </label>
                            <div className="relative">
                                <select
                                    id={currencySelectId}
                                    value={currency}
                                    onChange={(e) =>
                                        handlePageCurrencyChange(e.target.value as SearchCurrency)
                                    }
                                    className="h-9 cursor-pointer appearance-none border border-white/12 bg-[#060b16] pl-3 pr-8 text-xs font-semibold text-slate-200 focus:border-sky-400/70 focus:outline-hidden"
                                >
                                    <option value="all">Todas</option>
                                    <option value="USD">Dólares ($)</option>
                                    <option value="HNL">Lempiras (L)</option>
                                </select>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor={bedroomsSelectId}
                                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
                            >
                                Habitaciones
                            </label>
                            <div className="relative">
                                <select
                                    id={bedroomsSelectId}
                                    value={bedrooms}
                                    onChange={(e) => setBedrooms(e.target.value)}
                                    className="h-9 cursor-pointer appearance-none border border-white/12 bg-[#060b16] pl-3 pr-8 text-xs font-semibold text-slate-200 focus:border-sky-400/70 focus:outline-hidden"
                                >
                                    {SEARCH_BEDROOM_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:ml-auto">
                            <label
                                htmlFor={sortSelectId}
                                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
                            >
                                Ordenar
                            </label>
                            <div className="relative">
                                <select
                                    id={sortSelectId}
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value as SearchSort)}
                                    className="h-9 cursor-pointer appearance-none border border-white/12 bg-[#060b16] pl-3 pr-8 text-xs font-semibold text-slate-200 focus:border-sky-400/70 focus:outline-hidden"
                                >
                                    {SEARCH_SORT_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Divider & Bottom Action Row */}
                <div
                    className={`flex flex-col gap-3 border-t border-white/10 lg:flex-row lg:items-center lg:justify-between ${
                        isHero ? "mt-3 pt-3" : "mt-6 pt-5"
                    }`}
                >
                    <div className="flex flex-wrap items-center gap-4">
                        {/* Listing Type Toggle Switch (Ambas / Compra / Alquiler) */}
                        <div
                            role="group"
                            aria-label="Modalidad de operación"
                            className="inline-flex w-fit items-center gap-0.5 border border-white/12 bg-[#060b16]/90 p-0.5"
                        >
                            {SEARCH_LISTING_TYPE_OPTIONS.map((option) => {
                                const isActive = listingType === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setListingType(option.value)}
                                        aria-pressed={isActive}
                                        className={`cursor-pointer px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] transition-colors ${
                                            isActive
                                                ? "bg-sky-400 text-[#060b16]"
                                                : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <RuvarButton
                        type="submit"
                        variant="primary"
                        size={isHero ? "sm" : "md"}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        <Search className="size-3.5" />
                        <span>{isSubmitting ? "Buscando..." : "Buscar Propiedades"}</span>
                    </RuvarButton>
                </div>
            </form>
        </RuvarSurface>
    );
}
