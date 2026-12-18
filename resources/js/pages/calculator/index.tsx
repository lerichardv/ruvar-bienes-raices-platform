import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowUpRight,
    Building2,
    Calculator,
    ChevronDown,
    History,
    Landmark,
    MessageCircle,
    Percent,
    RotateCcw,
    SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
    type CalculatorPropertyOption,
    PropertyPickerDropdown,
} from "@/components/calculator/property-picker-dropdown";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
    RuvarTabButton,
} from "@/components/public";
import { Spinner } from "@/components/ui/spinner";
import {
    buildYearlyAmortizationSchedule,
    calculateMortgage,
    formatCurrencyAmount,
    type MortgageSummary,
} from "@/lib/mortgage";
import { buildWhatsAppHref, DEFAULT_OG_IMAGE_PATH, resolvePublicUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import type { PropertyCurrency } from "@/types/real-estate";

export interface PublicBankOption {
    id: number;
    name: string;
    slug: string;
    logo_url: string | null;
    annual_interest_rate: number;
    min_down_payment_percent: number;
    default_term_years: number;
    max_term_years: number;
    notes: string | null;
}

export interface CalculationHistoryItem {
    id: number;
    property_id: number | null;
    property_name: string | null;
    property_slug: string | null;
    bank_id: number | null;
    bank_name: string;
    is_custom_rate: boolean;
    currency: PropertyCurrency;
    currency_symbol: string;
    property_price: number;
    down_payment_percent: number;
    down_payment_amount: number;
    loan_amount: number;
    annual_interest_rate: number;
    term_years: number;
    monthly_payment: number;
    total_payment: number;
    total_interest: number;
    created_at: string;
    created_at_human: string;
}

interface FinancialCalculatorPageProps {
    banks: PublicBankOption[];
    properties: CalculatorPropertyOption[];
    history: CalculationHistoryItem[];
    initialPropertySlug: string | null;
}

type PriceMode = "property" | "manual";

interface CalculatedSnapshot {
    summary: MortgageSummary;
    currency: PropertyCurrency;
    propertyName: string | null;
    bankLabel: string;
    isCustomRate: boolean;
    inputKey: string;
}

const TERM_PRESETS = [5, 10, 15, 20, 25, 30] as const;

function buildInputKey(params: {
    priceMode: PriceMode;
    propertyId: number | null;
    currency: PropertyCurrency;
    price: number;
    downPaymentPercent: number;
    isCustomRate: boolean;
    bankId: number | null;
    rate: number;
    termYears: number;
}): string {
    return JSON.stringify(params);
}

export default function FinancialCalculatorPage({
    banks,
    properties,
    history,
    initialPropertySlug,
}: FinancialCalculatorPageProps) {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;

    const initialProperty = useMemo(() => {
        if (initialPropertySlug) {
            const matched = properties.find((item) => item.slug === initialPropertySlug);
            if (matched) {
                return matched;
            }
        }
        return properties[0] ?? null;
    }, [properties, initialPropertySlug]);

    const initialBank = banks[0] ?? null;

    const initialPriceMode: PriceMode = initialProperty ? "property" : "manual";
    const initialCurrency: PropertyCurrency = initialProperty?.currency ?? "USD";
    const initialPrice = initialProperty?.effective_price ?? 250000;
    const initialIsCustomRate = initialBank === null;
    const initialRate = initialBank?.annual_interest_rate ?? 10.5;
    const initialDownPayment = Math.max(20, initialBank?.min_down_payment_percent ?? 20);
    const initialTerm = initialBank?.default_term_years ?? 20;

    const [priceMode, setPriceMode] = useState<PriceMode>(initialPriceMode);
    const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(
        initialProperty?.id ?? null,
    );
    const [currency, setCurrency] = useState<PropertyCurrency>(initialCurrency);
    const [propertyPriceInput, setPropertyPriceInput] = useState<string>(String(initialPrice));

    const [isCustomRate, setIsCustomRate] = useState<boolean>(initialIsCustomRate);
    const [selectedBankId, setSelectedBankId] = useState<number | null>(initialBank?.id ?? null);
    const [interestRateInput, setInterestRateInput] = useState<string>(String(initialRate));
    const [downPaymentPercent, setDownPaymentPercent] = useState<number>(initialDownPayment);
    const [termYears, setTermYears] = useState<number>(initialTerm);

    const [calculated, setCalculated] = useState<CalculatedSnapshot | null>(null);

    const [showSchedule, setShowSchedule] = useState(false);
    const [isCalculating, setIsCalculating] = useState(false);

    const selectedProperty = useMemo(
        () => properties.find((item) => item.id === selectedPropertyId) ?? null,
        [properties, selectedPropertyId],
    );

    const selectedBank = useMemo(
        () =>
            !isCustomRate && selectedBankId !== null
                ? (banks.find((item) => item.id === selectedBankId) ?? null)
                : null,
        [banks, isCustomRate, selectedBankId],
    );

    const numericPrice = useMemo(() => {
        const parsed = Number.parseFloat(propertyPriceInput.replace(/,/g, ""));
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }, [propertyPriceInput]);

    const numericRate = useMemo(() => {
        const parsed = Number.parseFloat(interestRateInput);
        return Number.isFinite(parsed) && parsed >= 0 ? Math.min(60, parsed) : 0;
    }, [interestRateInput]);

    const maxTerm = selectedBank ? Math.max(5, selectedBank.max_term_years) : 35;

    const currentInputKey = useMemo(
        () =>
            buildInputKey({
                priceMode,
                propertyId: priceMode === "property" ? selectedPropertyId : null,
                currency,
                price: numericPrice,
                downPaymentPercent,
                isCustomRate,
                bankId: isCustomRate ? null : selectedBankId,
                rate: numericRate,
                termYears,
            }),
        [
            priceMode,
            selectedPropertyId,
            currency,
            numericPrice,
            downPaymentPercent,
            isCustomRate,
            selectedBankId,
            numericRate,
            termYears,
        ],
    );

    const activeCalculation =
        calculated !== null && calculated.inputKey === currentInputKey ? calculated : null;
    const summary = activeCalculation?.summary ?? null;
    const resultCurrency = activeCalculation?.currency ?? currency;

    const yearlySchedule = useMemo(
        () =>
            showSchedule && summary !== null
                ? buildYearlyAmortizationSchedule(
                      summary.loanAmount,
                      summary.annualInterestRate,
                      summary.termYears,
                  )
                : [],
        [showSchedule, summary],
    );

    const principalRatio =
        summary !== null && summary.totalPayment > 0
            ? Math.min(100, Math.round((summary.loanAmount / summary.totalPayment) * 100))
            : null;
    const interestRatio = principalRatio !== null ? Math.max(0, 100 - principalRatio) : null;

    const handleSelectProperty = (property: CalculatorPropertyOption | null) => {
        setSelectedPropertyId(property?.id ?? null);
        if (property) {
            setPriceMode("property");
            setCurrency(property.currency);
            setPropertyPriceInput(String(property.effective_price));
        }
    };

    const handleSelectBank = (bank: PublicBankOption) => {
        setIsCustomRate(false);
        setSelectedBankId(bank.id);
        setInterestRateInput(String(bank.annual_interest_rate));

        if (termYears > bank.max_term_years) {
            setTermYears(bank.default_term_years);
        }
    };

    const handleEnableCustomRate = () => {
        setIsCustomRate(true);
        setSelectedBankId(null);
    };

    const handleCalculate = () => {
        if (numericPrice < 1000) {
            toast.error("Ingresa un precio de propiedad válido (mínimo 1,000).");
            return;
        }

        const effectiveBank = !isCustomRate ? selectedBank : null;
        const effectiveRate = effectiveBank ? effectiveBank.annual_interest_rate : numericRate;
        const computed = calculateMortgage(
            numericPrice,
            downPaymentPercent,
            effectiveRate,
            termYears,
        );

        setCalculated({
            summary: computed,
            currency,
            propertyName: priceMode === "property" ? (selectedProperty?.name ?? null) : null,
            bankLabel: effectiveBank ? effectiveBank.name : "Tasa personalizada",
            isCustomRate: !effectiveBank,
            inputKey: currentInputKey,
        });

        setIsCalculating(true);
        router.post(
            "/calculadora/calcular",
            {
                property_id: priceMode === "property" ? selectedPropertyId : null,
                currency,
                property_price: numericPrice,
                down_payment_percent: downPaymentPercent,
                bank_id: effectiveBank ? effectiveBank.id : null,
                is_custom_rate: !effectiveBank,
                annual_interest_rate: effectiveRate,
                term_years: termYears,
            },
            {
                preserveScroll: true,
                onError: () => {
                    toast.error("Revisa los valores ingresados e intenta nuevamente.");
                },
                onFinish: () => {
                    setIsCalculating(false);
                },
            },
        );
    };

    const handleLoadHistoryItem = (item: CalculationHistoryItem) => {
        const hasProperty =
            item.property_id !== null && properties.some((prop) => prop.id === item.property_id);
        const nextPriceMode: PriceMode = hasProperty ? "property" : "manual";
        const nextPropertyId = hasProperty ? item.property_id : null;
        const matchedBank =
            !item.is_custom_rate && item.bank_id !== null
                ? (banks.find((b) => b.id === item.bank_id) ?? null)
                : null;
        const nextIsCustom = matchedBank === null;
        const nextBankId = matchedBank ? matchedBank.id : null;

        setPriceMode(nextPriceMode);
        setSelectedPropertyId(nextPropertyId);
        setCurrency(item.currency);
        setPropertyPriceInput(String(item.property_price));
        setDownPaymentPercent(item.down_payment_percent);
        setTermYears(item.term_years);
        setIsCustomRate(nextIsCustom);
        setSelectedBankId(nextBankId);
        setInterestRateInput(String(item.annual_interest_rate));

        setCalculated({
            summary: calculateMortgage(
                item.property_price,
                item.down_payment_percent,
                item.annual_interest_rate,
                item.term_years,
            ),
            currency: item.currency,
            propertyName: item.property_name,
            bankLabel: item.bank_name,
            isCustomRate: item.is_custom_rate,
            inputKey: buildInputKey({
                priceMode: nextPriceMode,
                propertyId: nextPropertyId,
                currency: item.currency,
                price: item.property_price,
                downPaymentPercent: item.down_payment_percent,
                isCustomRate: nextIsCustom,
                bankId: nextBankId,
                rate: item.annual_interest_rate,
                termYears: item.term_years,
            }),
        });
    };

    const whatsappMessage = activeCalculation
        ? [
              "Hola, utilicé la Calculadora Financiera de RUVAR Bienes Raíces y me gustaría recibir asesoría de financiamiento:",
              activeCalculation.propertyName
                  ? `Propiedad: ${activeCalculation.propertyName}`
                  : "Propiedad: Monto personalizado",
              `Precio: ${formatCurrencyAmount(activeCalculation.summary.propertyPrice, resultCurrency)}`,
              `Prima (${activeCalculation.summary.downPaymentPercent}%): ${formatCurrencyAmount(activeCalculation.summary.downPaymentAmount, resultCurrency)}`,
              `Monto a financiar: ${formatCurrencyAmount(activeCalculation.summary.loanAmount, resultCurrency)}`,
              `Banco / Tasa: ${activeCalculation.bankLabel} (${activeCalculation.summary.annualInterestRate.toFixed(2)}% anual)`,
              `Plazo: ${activeCalculation.summary.termYears} años`,
              `Cuota mensual estimada: ${formatCurrencyAmount(activeCalculation.summary.monthlyPayment, resultCurrency)}`,
          ].join("\n")
        : "Hola, estoy revisando la Calculadora Financiera de RUVAR Bienes Raíces y me gustaría recibir asesoría de financiamiento.";

    const contactTarget = buildWhatsAppHref(siteSettings, whatsappMessage);
    const belowBankMinDownPayment =
        selectedBank !== null && downPaymentPercent < selectedBank.min_down_payment_percent;

    return (
        <>
            <Head title="Calculadora Financiera - Ruvar Bienes Raíces">
                <meta
                    head-key="description"
                    name="description"
                    content="Calcula la cuota hipotecaria mensual de tu próxima propiedad con RUVAR Bienes Raíces utilizando tasas bancarias referenciales o personalizadas."
                />
                <meta
                    head-key="og:image"
                    property="og:image"
                    content={resolvePublicUrl(DEFAULT_OG_IMAGE_PATH)}
                />
            </Head>

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col bg-[#060b16] text-slate-100 antialiased selection:bg-sky-400/25 selection:text-white"
            >
                <PublicNavbar variant="solid" />

                <main className="ruvar-page-enter flex-1">
                    {/* Header Banner */}
                    <section className="border-b border-white/10 bg-[#070e1c] py-12 md:py-16">
                        <div className="mx-auto max-w-7xl px-6 md:px-12">
                            <div className="max-w-3xl space-y-3">
                                <RuvarBadge tone="sky">
                                    <Calculator className="size-3.5" />
                                    <span>Simulador Hipotecario</span>
                                </RuvarBadge>

                                <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                    Calculadora Financiera
                                </h1>

                                <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                                    Estima tu cuota mensual seleccionando una propiedad disponible
                                    en nuestro portafolio o ingresando un monto manual, con las
                                    tasas referenciales de los bancos aliados o una tasa
                                    personalizada.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Calculator Body */}
                    <section className="py-12 md:py-16">
                        <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-12">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                                {/* Left Configuration Column */}
                                <div className="space-y-6 lg:col-span-7">
                                    {/* 1. Property or Manual Price */}
                                    <RuvarSurface
                                        chamfer="16px"
                                        innerClassName="space-y-5 p-6 sm:p-7"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-400">
                                                    Paso 1
                                                </span>
                                                <h2 className="text-base font-bold uppercase tracking-tight text-white sm:text-lg">
                                                    Valor de la Propiedad
                                                </h2>
                                            </div>

                                            <div
                                                role="tablist"
                                                aria-label="Origen del precio de la propiedad"
                                                className="inline-flex w-fit items-center gap-1 border border-white/10 bg-[#060b16] p-1"
                                            >
                                                <RuvarTabButton
                                                    selected={priceMode === "property"}
                                                    onClick={() => {
                                                        setPriceMode("property");
                                                        if (selectedProperty) {
                                                            setCurrency(selectedProperty.currency);
                                                            setPropertyPriceInput(
                                                                String(
                                                                    selectedProperty.effective_price,
                                                                ),
                                                            );
                                                        }
                                                    }}
                                                >
                                                    <Building2 className="size-3.5" />
                                                    <span>Propiedad</span>
                                                </RuvarTabButton>
                                                <RuvarTabButton
                                                    selected={priceMode === "manual"}
                                                    onClick={() => setPriceMode("manual")}
                                                >
                                                    <SlidersHorizontal className="size-3.5" />
                                                    <span>Monto Manual</span>
                                                </RuvarTabButton>
                                            </div>
                                        </div>

                                        {priceMode === "property" ? (
                                            <div className="space-y-4">
                                                <PropertyPickerDropdown
                                                    properties={properties}
                                                    selectedId={selectedPropertyId}
                                                    onSelect={handleSelectProperty}
                                                />

                                                {selectedProperty && (
                                                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-white/10 bg-[#070e1c] px-4 py-3 text-xs">
                                                        <div className="space-y-0.5">
                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Precio tomado para el cálculo
                                                            </span>
                                                            <div className="flex items-baseline gap-2">
                                                                <strong className="text-base font-extrabold tabular-nums text-white">
                                                                    {formatCurrencyAmount(
                                                                        selectedProperty.effective_price,
                                                                        selectedProperty.currency,
                                                                    )}
                                                                </strong>
                                                                {selectedProperty.has_deal && (
                                                                    <span className="text-[11px] text-slate-500 line-through tabular-nums">
                                                                        {formatCurrencyAmount(
                                                                            selectedProperty.price,
                                                                            selectedProperty.currency,
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <Link
                                                            href={`/propiedades/${selectedProperty.slug}`}
                                                            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-sky-300 transition-colors hover:text-sky-200"
                                                        >
                                                            <span>Ver Propiedad</span>
                                                            <ArrowUpRight className="size-3.5" />
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor="calc-currency"
                                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                                    >
                                                        Moneda
                                                    </label>
                                                    <select
                                                        id="calc-currency"
                                                        value={currency}
                                                        onChange={(e) =>
                                                            setCurrency(
                                                                e.target.value as PropertyCurrency,
                                                            )
                                                        }
                                                        className="h-12 w-full rounded-sm border border-white/15 bg-[#060b16] px-3.5 text-sm font-bold text-white focus:border-sky-400 focus:outline-hidden"
                                                    >
                                                        <option value="USD">Dólares ($)</option>
                                                        <option value="HNL">Lempiras (L)</option>
                                                    </select>
                                                </div>

                                                <div className="space-y-1.5 sm:col-span-2">
                                                    <label
                                                        htmlFor="calc-manual-price"
                                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                                    >
                                                        Precio Estimado del Inmueble
                                                    </label>
                                                    <div className="relative">
                                                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-sky-300">
                                                            {currency === "USD" ? "$" : "L"}
                                                        </span>
                                                        <input
                                                            id="calc-manual-price"
                                                            type="number"
                                                            min={1000}
                                                            max={999999999}
                                                            step="500"
                                                            value={propertyPriceInput}
                                                            onChange={(e) =>
                                                                setPropertyPriceInput(
                                                                    e.target.value,
                                                                )
                                                            }
                                                            placeholder="250000"
                                                            className="h-12 w-full rounded-sm border border-white/15 bg-[#060b16] pl-9 pr-4 text-sm font-bold tabular-nums text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-hidden"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </RuvarSurface>

                                    {/* 2. Bank & Interest Rate */}
                                    <RuvarSurface
                                        chamfer="16px"
                                        innerClassName="space-y-5 p-6 sm:p-7"
                                    >
                                        <div>
                                            <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-400">
                                                Paso 2
                                            </span>
                                            <h2 className="text-base font-bold uppercase tracking-tight text-white sm:text-lg">
                                                Banco y Tasa de Interés Anual
                                            </h2>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Elige una institución financiera con tasa
                                                referencial o define una tasa personalizada.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {banks.map((bank) => {
                                                const isSelected =
                                                    !isCustomRate && selectedBankId === bank.id;

                                                return (
                                                    <button
                                                        key={bank.id}
                                                        type="button"
                                                        onClick={() => handleSelectBank(bank)}
                                                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-sm border p-3.5 text-left transition-all ${
                                                            isSelected
                                                                ? "border-sky-400 bg-sky-400/12 shadow-md shadow-sky-950/50"
                                                                : "border-white/10 bg-[#060b16] hover:border-white/25 hover:bg-[#081022]"
                                                        }`}
                                                    >
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-white/10 bg-[#0d1524]">
                                                                {bank.logo_url ? (
                                                                    <img
                                                                        src={bank.logo_url}
                                                                        alt={bank.name}
                                                                        className="size-full object-contain p-1"
                                                                    />
                                                                ) : (
                                                                    <Landmark className="size-4 text-sky-300" />
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <span className="block truncate text-xs font-bold text-white">
                                                                    {bank.name}
                                                                </span>
                                                                <span className="block text-[11px] text-slate-400">
                                                                    Prima mín.{" "}
                                                                    {bank.min_down_payment_percent}%
                                                                    · Hasta {bank.max_term_years}{" "}
                                                                    años
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <span
                                                            className={`shrink-0 rounded-xs px-2 py-1 text-xs font-extrabold tabular-nums ${
                                                                isSelected
                                                                    ? "bg-sky-400 text-[#060b16]"
                                                                    : "bg-white/10 text-sky-300"
                                                            }`}
                                                        >
                                                            {bank.annual_interest_rate.toFixed(2)}%
                                                        </span>
                                                    </button>
                                                );
                                            })}

                                            {/* Custom Rate Option */}
                                            <button
                                                type="button"
                                                onClick={handleEnableCustomRate}
                                                className={`flex cursor-pointer items-center justify-between gap-3 rounded-sm border p-3.5 text-left transition-all ${
                                                    isCustomRate
                                                        ? "border-emerald-400 bg-emerald-400/12 shadow-md shadow-emerald-950/40"
                                                        : "border-dashed border-white/20 bg-[#060b16] hover:border-white/35 hover:bg-[#081022]"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xs border border-white/10 bg-[#0d1524] text-emerald-300">
                                                        <Percent className="size-4" />
                                                    </div>
                                                    <div>
                                                        <span className="block text-xs font-bold text-white">
                                                            Tasa Personalizada
                                                        </span>
                                                        <span className="block text-[11px] text-slate-400">
                                                            Ingresa cualquier % anual
                                                        </span>
                                                    </div>
                                                </div>

                                                <span
                                                    className={`shrink-0 rounded-xs px-2 py-1 text-xs font-extrabold tabular-nums ${
                                                        isCustomRate
                                                            ? "bg-emerald-400 text-[#060b16]"
                                                            : "bg-white/10 text-emerald-300"
                                                    }`}
                                                >
                                                    Manual
                                                </span>
                                            </button>
                                        </div>

                                        {isCustomRate ? (
                                            <div className="rounded-sm border border-emerald-400/25 bg-[#060b16] p-4">
                                                <label
                                                    htmlFor="calc-custom-rate"
                                                    className="block text-[11px] font-bold uppercase tracking-wider text-emerald-300"
                                                >
                                                    Tasa de Interés Anual Personalizada (%)
                                                </label>
                                                <div className="mt-2 flex items-center gap-3">
                                                    <input
                                                        id="calc-custom-rate"
                                                        type="number"
                                                        min={0}
                                                        max={60}
                                                        step="0.05"
                                                        value={interestRateInput}
                                                        onChange={(e) =>
                                                            setInterestRateInput(e.target.value)
                                                        }
                                                        className="h-11 w-36 rounded-sm border border-white/15 bg-[#091224] px-3.5 text-sm font-bold tabular-nums text-white focus:border-emerald-400 focus:outline-hidden"
                                                    />
                                                    <span className="text-xs text-slate-400">
                                                        % anual nominal (ej. 8.75, 10.50, 12.00)
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            selectedBank?.notes && (
                                                <p className="rounded-sm border border-white/10 bg-[#060b16] px-4 py-3 text-xs leading-relaxed text-slate-400">
                                                    <strong className="text-slate-200">
                                                        {selectedBank.name}:
                                                    </strong>{" "}
                                                    {selectedBank.notes}
                                                </p>
                                            )
                                        )}
                                    </RuvarSurface>

                                    {/* 3. Down Payment & Term */}
                                    <RuvarSurface
                                        chamfer="16px"
                                        innerClassName="space-y-6 p-6 sm:p-7"
                                    >
                                        <div>
                                            <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-400">
                                                Paso 3
                                            </span>
                                            <h2 className="text-base font-bold uppercase tracking-tight text-white sm:text-lg">
                                                Prima y Plazo del Financiamiento
                                            </h2>
                                        </div>

                                        {/* Down Payment */}
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <label
                                                    htmlFor="calc-down-payment-range"
                                                    className="text-xs font-bold uppercase tracking-wider text-slate-300"
                                                >
                                                    Prima / Enganche
                                                </label>
                                                <span className="text-sm font-extrabold tabular-nums text-sky-300">
                                                    {downPaymentPercent}%
                                                </span>
                                            </div>

                                            <input
                                                id="calc-down-payment-range"
                                                type="range"
                                                min={0}
                                                max={80}
                                                step={1}
                                                value={Math.min(80, downPaymentPercent)}
                                                onChange={(e) =>
                                                    setDownPaymentPercent(Number(e.target.value))
                                                }
                                                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-sky-400"
                                            />

                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {[10, 15, 20, 25, 30].map((pct) => (
                                                        <button
                                                            key={pct}
                                                            type="button"
                                                            onClick={() =>
                                                                setDownPaymentPercent(pct)
                                                            }
                                                            className={`cursor-pointer rounded-xs border px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors ${
                                                                downPaymentPercent === pct
                                                                    ? "border-sky-400 bg-sky-400/20 text-sky-200"
                                                                    : "border-white/10 bg-[#060b16] text-slate-400 hover:text-white"
                                                            }`}
                                                        >
                                                            {pct}%
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <input
                                                        type="number"
                                                        aria-label="Porcentaje de prima exacto"
                                                        min={0}
                                                        max={95}
                                                        step="0.5"
                                                        value={downPaymentPercent}
                                                        onChange={(e) => {
                                                            const next = Number.parseFloat(
                                                                e.target.value,
                                                            );
                                                            setDownPaymentPercent(
                                                                Number.isFinite(next)
                                                                    ? Math.max(
                                                                          0,
                                                                          Math.min(95, next),
                                                                      )
                                                                    : 0,
                                                            );
                                                        }}
                                                        className="h-8 w-20 rounded-xs border border-white/15 bg-[#060b16] px-2 text-right text-xs font-bold tabular-nums text-white focus:border-sky-400 focus:outline-hidden"
                                                    />
                                                    <span className="text-xs font-bold text-slate-400">
                                                        %
                                                    </span>
                                                </div>
                                            </div>

                                            {belowBankMinDownPayment && selectedBank && (
                                                <p className="text-xs text-amber-300">
                                                    Nota: {selectedBank.name} suele requerir una
                                                    prima mínima referencial del{" "}
                                                    {selectedBank.min_down_payment_percent}%.
                                                </p>
                                            )}
                                        </div>

                                        {/* Term Years */}
                                        <div className="space-y-3 border-t border-white/10 pt-5">
                                            <div className="flex items-center justify-between gap-2">
                                                <label
                                                    htmlFor="calc-term-range"
                                                    className="text-xs font-bold uppercase tracking-wider text-slate-300"
                                                >
                                                    Plazo del Préstamo
                                                </label>
                                                <span className="text-sm font-extrabold tabular-nums text-white">
                                                    {termYears} {termYears === 1 ? "año" : "años"} (
                                                    {termYears * 12} cuotas)
                                                </span>
                                            </div>

                                            <input
                                                id="calc-term-range"
                                                type="range"
                                                min={1}
                                                max={maxTerm}
                                                step={1}
                                                value={Math.min(maxTerm, termYears)}
                                                onChange={(e) =>
                                                    setTermYears(Number(e.target.value))
                                                }
                                                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-sky-400"
                                            />

                                            <div className="flex flex-wrap gap-1.5">
                                                {TERM_PRESETS.filter((yr) => yr <= maxTerm).map(
                                                    (yr) => (
                                                        <button
                                                            key={yr}
                                                            type="button"
                                                            onClick={() => setTermYears(yr)}
                                                            className={`cursor-pointer rounded-xs border px-3 py-1 text-[11px] font-bold tabular-nums transition-colors ${
                                                                termYears === yr
                                                                    ? "border-sky-400 bg-sky-400/20 text-sky-200"
                                                                    : "border-white/10 bg-[#060b16] text-slate-400 hover:text-white"
                                                            }`}
                                                        >
                                                            {yr} años
                                                        </button>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </RuvarSurface>
                                </div>

                                {/* Right Results Column (Sticky) */}
                                <div className="lg:col-span-5">
                                    <div className="lg:sticky lg:top-24">
                                        <RuvarSurface
                                            chamfer="18px"
                                            className="shadow-2xl shadow-black/50"
                                            innerClassName="space-y-6 bg-[#0a1324] p-6 sm:p-8"
                                        >
                                            <div className="space-y-2 border-b border-white/10 pb-5">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-sky-300">
                                                        Cuota Mensual Estimada
                                                    </span>
                                                    {activeCalculation === null && (
                                                        <span className="rounded-xs bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                                            Presiona Calcular
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-4xl font-black tracking-tight tabular-nums text-white sm:text-[2.6rem]">
                                                    {summary
                                                        ? formatCurrencyAmount(
                                                              summary.monthlyPayment,
                                                              resultCurrency,
                                                          )
                                                        : "—"}
                                                </div>
                                                <p className="text-xs text-slate-400">
                                                    {activeCalculation && summary
                                                        ? `${activeCalculation.bankLabel} · ${summary.annualInterestRate.toFixed(2)}% anual · ${summary.termYears} años`
                                                        : "— · — · —"}
                                                </p>
                                            </div>

                                            {/* Breakdown Metrics */}
                                            <dl className="space-y-3 text-sm">
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-slate-400">
                                                        Valor del inmueble
                                                    </dt>
                                                    <dd className="font-bold tabular-nums text-white">
                                                        {summary
                                                            ? formatCurrencyAmount(
                                                                  summary.propertyPrice,
                                                                  resultCurrency,
                                                              )
                                                            : "—"}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-slate-400">
                                                        {summary
                                                            ? `Prima (${summary.downPaymentPercent}%)`
                                                            : "Prima"}
                                                    </dt>
                                                    <dd className="font-bold tabular-nums text-emerald-400">
                                                        {summary
                                                            ? `- ${formatCurrencyAmount(
                                                                  summary.downPaymentAmount,
                                                                  resultCurrency,
                                                              )}`
                                                            : "—"}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                                                    <dt className="font-semibold text-slate-200">
                                                        Monto a financiar
                                                    </dt>
                                                    <dd className="text-base font-extrabold tabular-nums text-sky-300">
                                                        {summary
                                                            ? formatCurrencyAmount(
                                                                  summary.loanAmount,
                                                                  resultCurrency,
                                                              )
                                                            : "—"}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-slate-400">
                                                        Total intereses estimados
                                                    </dt>
                                                    <dd className="font-bold tabular-nums text-amber-300">
                                                        {summary
                                                            ? formatCurrencyAmount(
                                                                  summary.totalInterest,
                                                                  resultCurrency,
                                                              )
                                                            : "—"}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-slate-400">
                                                        {summary
                                                            ? `Total a pagar (${summary.totalMonths} cuotas)`
                                                            : "Total a pagar"}
                                                    </dt>
                                                    <dd className="font-bold tabular-nums text-white">
                                                        {summary
                                                            ? formatCurrencyAmount(
                                                                  summary.totalPayment,
                                                                  resultCurrency,
                                                              )
                                                            : "—"}
                                                    </dd>
                                                </div>
                                            </dl>

                                            {/* Capital vs Interest Visual Ratio */}
                                            <div className="space-y-2 rounded-sm border border-white/10 bg-[#060b16] p-4">
                                                <div className="flex items-center justify-between text-[11px] font-bold">
                                                    <span className="text-sky-300">
                                                        {principalRatio !== null
                                                            ? `Capital (${principalRatio}%)`
                                                            : "Capital (—)"}
                                                    </span>
                                                    <span className="text-amber-300">
                                                        {interestRatio !== null
                                                            ? `Intereses (${interestRatio}%)`
                                                            : "Intereses (—)"}
                                                    </span>
                                                </div>
                                                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                                                    {principalRatio !== null &&
                                                        interestRatio !== null && (
                                                            <>
                                                                <div
                                                                    style={{
                                                                        width: `${principalRatio}%`,
                                                                    }}
                                                                    className="bg-sky-400 transition-all duration-300"
                                                                />
                                                                <div
                                                                    style={{
                                                                        width: `${interestRatio}%`,
                                                                    }}
                                                                    className="bg-amber-400 transition-all duration-300"
                                                                />
                                                            </>
                                                        )}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="space-y-3">
                                                <RuvarButton
                                                    type="button"
                                                    variant="primary"
                                                    size="lg"
                                                    className="w-full"
                                                    disabled={isCalculating || numericPrice < 1000}
                                                    onClick={handleCalculate}
                                                >
                                                    {isCalculating ? (
                                                        <>
                                                            <Spinner className="size-4 text-[#060b16]" />
                                                            <span>Calculando...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Calculator className="size-4 shrink-0" />
                                                            <span>Calcular Cuota</span>
                                                        </>
                                                    )}
                                                </RuvarButton>

                                                {contactTarget && (
                                                    <RuvarButton
                                                        href={contactTarget.href}
                                                        openInNewTab={contactTarget.isExternal}
                                                        variant="institutional"
                                                        size="md"
                                                        className="w-full"
                                                    >
                                                        <MessageCircle className="size-4 shrink-0 text-emerald-400" />
                                                        <span>Consultar Financiamiento</span>
                                                        <ArrowUpRight className="size-4 shrink-0" />
                                                    </RuvarButton>
                                                )}
                                            </div>

                                            <p
                                                role="note"
                                                className="text-xs leading-relaxed text-slate-400"
                                            >
                                                <strong className="font-semibold text-slate-300">
                                                    Aviso importante:
                                                </strong>{" "}
                                                Los cálculos mostrados en esta calculadora son{" "}
                                                <strong className="font-semibold text-slate-200">
                                                    únicamente estimaciones referenciales
                                                </strong>
                                                . La cuota real, tasa definitiva y condiciones del
                                                crédito serán proporcionadas{" "}
                                                <strong className="font-semibold text-slate-200">
                                                    únicamente por el banco
                                                </strong>{" "}
                                                según tu evaluación financiera. Este cálculo no
                                                incluye seguros, comisiones ni gastos de cierre, los
                                                cuales pueden variar para cada banco.
                                            </p>
                                        </RuvarSurface>
                                    </div>
                                </div>
                            </div>

                            {/* Collapsible Yearly Amortization Schedule */}
                            {summary !== null && (
                                <RuvarSurface chamfer="16px" innerClassName="overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowSchedule((prev) => !prev)}
                                        aria-expanded={showSchedule}
                                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-white/[0.03]"
                                    >
                                        <div>
                                            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                                                Proyección Anual de Amortización
                                            </h2>
                                            <p className="mt-0.5 text-xs text-slate-400">
                                                Consulta cuánto abonas a capital e intereses año con
                                                año durante los {summary.termYears} años.
                                            </p>
                                        </div>
                                        <ChevronDown
                                            className={`size-5 shrink-0 text-sky-300 transition-transform duration-200 ${
                                                showSchedule ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {showSchedule && (
                                        <div className="overflow-x-auto border-t border-white/10">
                                            <table className="w-full border-collapse text-left text-xs">
                                                <thead>
                                                    <tr className="border-b border-white/10 bg-[#060b16] text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                        <th className="px-6 py-3">Año</th>
                                                        <th className="px-6 py-3 text-right">
                                                            Capital Abonado
                                                        </th>
                                                        <th className="px-6 py-3 text-right">
                                                            Intereses
                                                        </th>
                                                        <th className="px-6 py-3 text-right">
                                                            Total Anual
                                                        </th>
                                                        <th className="px-6 py-3 text-right">
                                                            Saldo Restante
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-white/5">
                                                    {yearlySchedule.map((row) => (
                                                        <tr
                                                            key={row.year}
                                                            className="hover:bg-white/[0.02]"
                                                        >
                                                            <td className="px-6 py-3 font-bold tabular-nums text-white">
                                                                Año {row.year}
                                                            </td>
                                                            <td className="px-6 py-3 text-right font-semibold tabular-nums text-sky-300">
                                                                {formatCurrencyAmount(
                                                                    row.principalPaid,
                                                                    resultCurrency,
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3 text-right tabular-nums text-amber-300">
                                                                {formatCurrencyAmount(
                                                                    row.interestPaid,
                                                                    resultCurrency,
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3 text-right tabular-nums text-slate-200">
                                                                {formatCurrencyAmount(
                                                                    row.totalPaid,
                                                                    resultCurrency,
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3 text-right font-bold tabular-nums text-white">
                                                                {formatCurrencyAmount(
                                                                    row.endingBalance,
                                                                    resultCurrency,
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </RuvarSurface>
                            )}

                            {/* Visitor Calculation History */}
                            {history.length > 0 && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <History className="size-4 text-sky-400" />
                                        <h2 className="text-sm font-bold uppercase tracking-widest text-white">
                                            Tus Cálculos Recientes ({history.length})
                                        </h2>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                        {history.map((item) => (
                                            <RuvarSurface
                                                key={item.id}
                                                chamfer="12px"
                                                innerClassName="flex flex-col justify-between gap-4 p-5"
                                            >
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <RuvarBadge
                                                            tone={
                                                                item.is_custom_rate
                                                                    ? "emerald"
                                                                    : "sky"
                                                            }
                                                        >
                                                            <span>{item.bank_name}</span>
                                                        </RuvarBadge>
                                                        <span className="text-[11px] text-slate-500">
                                                            {item.created_at}
                                                        </span>
                                                    </div>

                                                    <h3 className="truncate text-sm font-bold text-white">
                                                        {item.property_name ?? "Monto Manual"}
                                                    </h3>

                                                    <div className="text-2xl font-black tabular-nums text-sky-300">
                                                        {formatCurrencyAmount(
                                                            item.monthly_payment,
                                                            item.currency,
                                                        )}
                                                        <span className="ml-1 text-xs font-semibold text-slate-400">
                                                            / mes
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-slate-400">
                                                        Precio:{" "}
                                                        <strong className="tabular-nums text-slate-200">
                                                            {formatCurrencyAmount(
                                                                item.property_price,
                                                                item.currency,
                                                            )}
                                                        </strong>{" "}
                                                        · Prima {item.down_payment_percent}% ·{" "}
                                                        {item.annual_interest_rate.toFixed(2)}% ·{" "}
                                                        {item.term_years} años
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleLoadHistoryItem(item)}
                                                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xs border border-white/15 bg-[#060b16] py-2 text-[11px] font-bold uppercase tracking-wider text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-200"
                                                >
                                                    <RotateCcw className="size-3.5" />
                                                    <span>Cargar en Calculadora</span>
                                                </button>
                                            </RuvarSurface>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
