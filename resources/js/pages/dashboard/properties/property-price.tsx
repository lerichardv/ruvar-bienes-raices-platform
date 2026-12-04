import { formatPropertyPrice, type PropertyCurrency, type PropertyListingType } from "./types";

interface PropertyPriceProps {
    price: number;
    currency: PropertyCurrency;
    listingType: PropertyListingType;
    hasDeal: boolean;
    dealPrice: number | null;
    size?: "table" | "detail";
}

export function PropertyPrice({
    price,
    currency,
    listingType,
    hasDeal,
    dealPrice,
    size = "table",
}: PropertyPriceProps) {
    const formattedOriginal = formatPropertyPrice(price, currency, listingType);
    const showDeal = hasDeal && dealPrice !== null;

    if (!showDeal) {
        return (
            <span
                className={
                    size === "detail"
                        ? "text-lg font-black tabular-nums text-[#0b1a30] dark:text-blue-300"
                        : "text-sm font-black tabular-nums text-slate-900 dark:text-white"
                }
            >
                {formattedOriginal}
            </span>
        );
    }

    const formattedDeal = formatPropertyPrice(dealPrice, currency, listingType);

    return (
        <div className="flex flex-col">
            <span
                className={
                    size === "detail"
                        ? "text-xs font-semibold line-through tabular-nums text-slate-400"
                        : "text-xs font-semibold line-through tabular-nums text-slate-400"
                }
            >
                {formattedOriginal}
            </span>
            <span
                className={
                    size === "detail"
                        ? "text-lg font-black tabular-nums text-[#059669] dark:text-emerald-400"
                        : "text-sm font-black tabular-nums text-[#059669] dark:text-emerald-400"
                }
            >
                {formattedDeal}
            </span>
        </div>
    );
}
