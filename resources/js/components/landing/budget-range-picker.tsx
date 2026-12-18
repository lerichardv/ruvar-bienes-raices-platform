import { formatBudgetValue } from "@/lib/search";
import type { PropertyCurrency } from "@/types/real-estate";

interface BudgetRangePickerProps {
    minId: string;
    maxId: string;
    currency: PropertyCurrency;
    minPrice: string;
    maxPrice: string;
    onMinChange: (value: string) => void;
    onMaxChange: (value: string) => void;
    error?: string | null;
    compact?: boolean;
}

const SLIDER_BOUNDS: Record<PropertyCurrency, { min: number; max: number; step: number }> = {
    USD: { min: 0, max: 1500000, step: 5000 },
    HNL: { min: 0, max: 25000000, step: 100000 },
};

const RANGE_THUMB_CLASSES =
    "pointer-events-none absolute inset-x-0 top-1/2 h-1.5 w-full -translate-y-1/2 appearance-none bg-transparent focus:outline-hidden " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-sky-400 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 active:[&::-webkit-slider-thumb]:cursor-grabbing " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-sky-400 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-md";

export function BudgetRangePicker({
    minId,
    maxId,
    currency,
    minPrice,
    maxPrice,
    onMinChange,
    onMaxChange,
    error = null,
    compact = false,
}: BudgetRangePickerProps) {
    const bounds = SLIDER_BOUNDS[currency];
    const currencySymbol = currency === "HNL" ? "L" : "$";

    const parsedMin = minPrice.trim() !== "" && !Number.isNaN(Number(minPrice)) ? Number(minPrice) : null;
    const parsedMax = maxPrice.trim() !== "" && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : null;

    const sliderMin =
        parsedMin !== null
            ? Math.max(bounds.min, Math.min(parsedMin, bounds.max - bounds.step))
            : bounds.min;
    const sliderMax =
        parsedMax !== null
            ? Math.min(bounds.max, Math.max(parsedMax, bounds.min + bounds.step))
            : bounds.max;

    const effectiveSliderMin = Math.min(sliderMin, sliderMax - bounds.step);
    const effectiveSliderMax = Math.max(sliderMax, effectiveSliderMin + bounds.step);

    const minPercent = ((effectiveSliderMin - bounds.min) / (bounds.max - bounds.min)) * 100;
    const maxPercent = ((effectiveSliderMax - bounds.min) / (bounds.max - bounds.min)) * 100;

    const handleSliderMinChange = (raw: string) => {
        const next = Math.min(Number(raw), effectiveSliderMax - bounds.step);
        onMinChange(next <= bounds.min ? "" : String(next));
    };

    const handleSliderMaxChange = (raw: string) => {
        const next = Math.max(Number(raw), effectiveSliderMin + bounds.step);
        onMaxChange(next >= bounds.max ? "" : String(next));
    };

    const inputHeight = compact ? "h-10 text-xs sm:text-sm" : "h-12 text-sm";
    const labelSize = compact ? "text-[10px]" : "text-[11px]";
    const borderClass = error
        ? "border-rose-400/80 focus:border-rose-400"
        : "border-white/15 focus:border-sky-400/70";

    return (
        <div className="sm:col-span-2">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
                {/* Presupuesto Mín. */}
                <div className={compact ? "space-y-1" : "space-y-2"}>
                    <label
                        htmlFor={minId}
                        className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${labelSize}`}
                    >
                        Presupuesto Mín.{" "}
                        <span className="text-sky-400/80">({currency})</span>
                    </label>
                    <div className="relative flex items-center">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 text-xs font-bold text-slate-400"
                        >
                            {currencySymbol}
                        </span>
                        <input
                            id={minId}
                            type="number"
                            min={0}
                            step="any"
                            inputMode="decimal"
                            value={minPrice}
                            onChange={(e) => onMinChange(e.target.value)}
                            placeholder="Mínimo"
                            aria-invalid={Boolean(error)}
                            className={`w-full border bg-[#060b16]/90 pl-7 pr-3 font-medium text-white placeholder:text-slate-500 transition-colors focus:outline-hidden ${borderClass} ${inputHeight}`}
                        />
                    </div>
                </div>

                {/* Presupuesto Máx. */}
                <div className={compact ? "space-y-1" : "space-y-2"}>
                    <label
                        htmlFor={maxId}
                        className={`block font-bold uppercase tracking-[0.14em] text-slate-400 ${labelSize}`}
                    >
                        Presupuesto Máx.{" "}
                        <span className="text-sky-400/80">({currency})</span>
                    </label>
                    <div className="relative flex items-center">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 text-xs font-bold text-slate-400"
                        >
                            {currencySymbol}
                        </span>
                        <input
                            id={maxId}
                            type="number"
                            min={0}
                            step="any"
                            inputMode="decimal"
                            value={maxPrice}
                            onChange={(e) => onMaxChange(e.target.value)}
                            placeholder="Máximo"
                            aria-invalid={Boolean(error)}
                            className={`w-full border bg-[#060b16]/90 pl-7 pr-3 font-medium text-white placeholder:text-slate-500 transition-colors focus:outline-hidden ${borderClass} ${inputHeight}`}
                        />
                    </div>
                </div>
            </div>

            {/* Dual-Thumb Range Slider Picker */}
            <div className={compact ? "mt-2" : "mt-3"}>
                <div className="relative flex h-5 items-center">
                    {/* Base Track */}
                    <div className="h-1 w-full bg-white/15" />
                    {/* Active Range Highlight */}
                    <div
                        className="pointer-events-none absolute h-1 bg-sky-400"
                        style={{
                            left: `${minPercent}%`,
                            width: `${Math.max(0, maxPercent - minPercent)}%`,
                        }}
                    />
                    <input
                        type="range"
                        aria-label={`Rango mínimo de presupuesto (${currency})`}
                        min={bounds.min}
                        max={bounds.max}
                        step={bounds.step}
                        value={effectiveSliderMin}
                        onChange={(e) => handleSliderMinChange(e.target.value)}
                        className={RANGE_THUMB_CLASSES}
                    />
                    <input
                        type="range"
                        aria-label={`Rango máximo de presupuesto (${currency})`}
                        min={bounds.min}
                        max={bounds.max}
                        step={bounds.step}
                        value={effectiveSliderMax}
                        onChange={(e) => handleSliderMaxChange(e.target.value)}
                        className={RANGE_THUMB_CLASSES}
                    />
                </div>
                <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-400">
                    <span>{formatBudgetValue(bounds.min, currency)}</span>
                    <span>{formatBudgetValue(bounds.max, currency)}+</span>
                </div>
            </div>

            {error && (
                <p role="alert" className="mt-1.5 text-[11px] font-medium text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
