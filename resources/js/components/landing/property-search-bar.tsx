import { router } from "@inertiajs/react";
import { ChevronDown, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { RuvarButton, RuvarSurface } from "@/components/public";
import { Switch } from "@/components/ui/switch";
import {
    buildSearchQueryParams,
    DEFAULT_SEARCH_FILTERS,
    formatBudgetValue,
    getBudgetOptions,
    type PublicSearchFilters,
    SEARCH_BEDROOM_OPTIONS,
    SEARCH_PROPERTY_TYPE_OPTIONS,
    SEARCH_SORT_OPTIONS,
    type SearchCurrency,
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
    locationSuggestions = [],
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
    const [exclusive, setExclusive] = useState<boolean>(mergedInitial.exclusive);
    const [bedrooms, setBedrooms] = useState<string>(
        mergedInitial.bedrooms !== null ? String(mergedInitial.bedrooms) : "",
    );
    const [sort, setSort] = useState<SearchSort>(mergedInitial.sort);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setQuery(mergedInitial.q);
        setPropertyType(mergedInitial.type);
        setCurrency(mergedInitial.currency);
        if (mergedInitial.currency === "USD" || mergedInitial.currency === "HNL") {
            setBudgetCurrency(mergedInitial.currency);
        }
        setMinPrice(mergedInitial.min_price !== null ? String(mergedInitial.min_price) : "");
        setMaxPrice(mergedInitial.max_price !== null ? String(mergedInitial.max_price) : "");
        setExclusive(mergedInitial.exclusive);
        setBedrooms(mergedInitial.bedrooms !== null ? String(mergedInitial.bedrooms) : "");
        setSort(mergedInitial.sort);
    }, [mergedInitial]);

    const activeBudgetCurrency: PropertyCurrency =
        currency === "HNL" ? "HNL" : currency === "USD" ? "USD" : budgetCurrency;

    const baseBudgetOptions = useMemo(
        () => getBudgetOptions(activeBudgetCurrency),
        [activeBudgetCurrency],
    );

    const parsedMin = minPrice !== "" ? Number(minPrice) : null;
    const parsedMax = maxPrice !== "" ? Number(maxPrice) : null;

    const minOptions = useMemo(() => {
        const list = [...baseBudgetOptions];
        if (parsedMin !== null && !list.some((opt) => opt.value === parsedMin)) {
            list.push({
                value: parsedMin,
                label: formatBudgetValue(parsedMin, activeBudgetCurrency),
            });
            list.sort((a, b) => a.value - b.value);
        }
        return list;
    }, [baseBudgetOptions, parsedMin, activeBudgetCurrency]);

    const maxOptions = useMemo(() => {
        const list = baseBudgetOptions.filter(
            (opt) => parsedMin === null || opt.value >= parsedMin,
        );
        if (parsedMax !== null && !list.some((opt) => opt.value === parsedMax)) {
            list.push({
                value: parsedMax,
                label: formatBudgetValue(parsedMax, activeBudgetCurrency),
            });
            list.sort((a, b) => a.value - b.value);
        }
        return list;
    }, [baseBudgetOptions, parsedMin, parsedMax, activeBudgetCurrency]);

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

    const handleMinChange = (value: string) => {
        setMinPrice(value);
        if (value !== "" && maxPrice !== "" && Number(value) > Number(maxPrice)) {
            setMaxPrice("");
        }
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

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
            currency: resolvedCurrency,
            min_price: parsedMin,
            max_price: parsedMax,
            exclusive,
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
    const locationListId = `${idPrefix}-location-list`;
    const typeSelectId = `${idPrefix}-type`;
    const minPriceSelectId = `${idPrefix}-min-price`;
    const maxPriceSelectId = `${idPrefix}-max-price`;
    const exclusiveSwitchId = `${idPrefix}-exclusive`;
    const exclusiveLabelId = `${idPrefix}-exclusive-label`;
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
                    {/* 1. Ubicación */}
                    <div className={isHero ? "space-y-1" : "space-y-2"}>
                        <label
                            htmlFor={locationInputId}
                            className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${
                                isHero ? "text-[10px]" : "text-[11px]"
                            }`}
                        >
                            Ubicación
                        </label>
                        <div className="relative flex items-center">
                            <MapPin
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 size-3.5 text-sky-400/80"
                            />
                            <input
                                id={locationInputId}
                                type="text"
                                list={locationSuggestions.length > 0 ? locationListId : undefined}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Ciudad o zona..."
                                autoComplete="off"
                                className={`w-full border border-white/15 bg-[#060b16]/90 pl-9 pr-8 text-white placeholder:text-slate-500 transition-colors focus:border-sky-400/70 focus:outline-hidden ${
                                    isHero ? "h-10 text-xs sm:text-sm" : "h-12 text-sm"
                                }`}
                            />
                            {query.trim() !== "" && (
                                <button
                                    type="button"
                                    onClick={() => setQuery("")}
                                    aria-label="Limpiar ubicación"
                                    className="absolute right-2 flex size-6 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:text-white"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                            {locationSuggestions.length > 0 && (
                                <datalist id={locationListId}>
                                    {locationSuggestions.map((location) => (
                                        <option key={location} value={location} />
                                    ))}
                                </datalist>
                            )}
                        </div>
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

                    {/* 3. Presupuesto Mín. */}
                    <div className={isHero ? "space-y-1" : "space-y-2"}>
                        <label
                            htmlFor={minPriceSelectId}
                            className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${
                                isHero ? "text-[10px]" : "text-[11px]"
                            }`}
                        >
                            Presupuesto Mín.{" "}
                            <span className="text-sky-400/80">({activeBudgetCurrency})</span>
                        </label>
                        <div className="relative">
                            <select
                                id={minPriceSelectId}
                                value={minPrice}
                                onChange={(e) => handleMinChange(e.target.value)}
                                className={`w-full cursor-pointer appearance-none border border-white/15 bg-[#060b16]/90 pl-3 pr-9 font-medium text-white transition-colors focus:border-sky-400/70 focus:outline-hidden ${
                                    isHero ? "h-10 text-xs sm:text-sm" : "h-12 text-sm"
                                }`}
                            >
                                <option value="">Cualquiera</option>
                                {minOptions.map((option) => (
                                    <option key={option.value} value={String(option.value)}>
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

                    {/* 4. Presupuesto Máx. */}
                    <div className={isHero ? "space-y-1" : "space-y-2"}>
                        <label
                            htmlFor={maxPriceSelectId}
                            className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${
                                isHero ? "text-[10px]" : "text-[11px]"
                            }`}
                        >
                            Presupuesto Máx.{" "}
                            <span className="text-sky-400/80">({activeBudgetCurrency})</span>
                        </label>
                        <div className="relative">
                            <select
                                id={maxPriceSelectId}
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className={`w-full cursor-pointer appearance-none border border-white/15 bg-[#060b16]/90 pl-3 pr-9 font-medium text-white transition-colors focus:border-sky-400/70 focus:outline-hidden ${
                                    isHero ? "h-10 text-xs sm:text-sm" : "h-12 text-sm"
                                }`}
                            >
                                <option value="">Cualquiera</option>
                                {maxOptions.map((option) => (
                                    <option key={option.value} value={String(option.value)}>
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
                    className={`flex flex-col gap-3 border-t border-white/10 sm:flex-row sm:items-center sm:justify-between ${
                        isHero ? "mt-3 pt-3" : "mt-6 pt-5"
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <Switch
                            id={exclusiveSwitchId}
                            checked={exclusive}
                            onCheckedChange={setExclusive}
                            aria-labelledby={exclusiveLabelId}
                            className={
                                exclusive
                                    ? "bg-sky-400! dark:bg-sky-400!"
                                    : "bg-white/15! dark:bg-white/15!"
                            }
                        />
                        <label
                            id={exclusiveLabelId}
                            htmlFor={exclusiveSwitchId}
                            className={`cursor-pointer select-none font-bold uppercase tracking-[0.12em] text-slate-300 transition-colors hover:text-white ${
                                isHero ? "text-[11px]" : "text-xs"
                            }`}
                        >
                            Obra Nueva / Proyecto Exclusivo
                        </label>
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
