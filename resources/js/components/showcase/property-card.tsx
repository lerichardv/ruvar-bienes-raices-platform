import { Link } from "@inertiajs/react";
import {
    ArrowUpRight,
    Bath,
    BedDouble,
    Building2,
    Car,
    FolderKanban,
    MapPin,
    Ruler,
} from "lucide-react";
import { RuvarBadge, RuvarButton, RuvarSurface, ShareDropdown } from "@/components/public";
import { buildPropertySharePayload } from "@/lib/share";
import { formatPropertyPrice, type PropertyItem } from "@/types/real-estate";

interface PropertyCardProps {
    property: PropertyItem;
}

export function PropertyCard({ property }: PropertyCardProps) {
    const showDeal = property.has_deal && property.deal_price !== null;
    const formattedPrice = formatPropertyPrice(
        property.price,
        property.currency,
        property.listing_type,
    );
    const formattedDealPrice = showDeal
        ? formatPropertyPrice(property.deal_price!, property.currency, property.listing_type)
        : null;

    const areaDisplay =
        property.construction_area_m2 !== null && property.construction_area_m2 > 0
            ? `${property.construction_area_m2} m²`
            : `${property.area_m2} m²`;
    const displayLocation = property.address?.trim() || property.project?.location || null;
    const sharePayload = buildPropertySharePayload(property);
    const detailHref =
        property.property_type === "local"
            ? `/locales/${property.slug}`
            : `/propiedades/${property.slug}`;

    return (
        <article className="group transition-transform duration-300 hover:-translate-y-1">
            <RuvarSurface
                interactive
                chamfer="16px"
                className="h-full shadow-lg shadow-black/30"
                innerClassName="flex flex-col"
            >
                {/* Cover Image */}
                <Link
                    href={detailHref}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#070e1c]"
                >
                    {property.cover_image_url ? (
                        <img
                            src={property.cover_image_url}
                            alt={property.name}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center bg-[#091224] text-slate-600">
                            <Building2 className="size-10" />
                        </div>
                    )}

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1524] via-[#0d1524]/15 to-transparent"
                    />

                    {/* Top Badges */}
                    <div className="absolute inset-x-3.5 top-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <RuvarBadge tone={property.listing_type === "sale" ? "emerald" : "sky"}>
                                {property.listing_type_label}
                            </RuvarBadge>

                            {showDeal && <RuvarBadge tone="solid-emerald">Oferta</RuvarBadge>}
                        </div>

                        <span
                            style={{ "--ruvar-chamfer": "6px" } as React.CSSProperties}
                            className="ruvar-chamfer flex size-8 items-center justify-center bg-[#060b16]/85 text-white opacity-0 ring-1 ring-white/20 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100"
                        >
                            <ArrowUpRight className="size-4" />
                        </span>
                    </div>

                    {/* Bottom Project Pill */}
                    {property.project && (
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <RuvarBadge tone="dark" className="max-w-full">
                                <FolderKanban className="size-3 shrink-0 text-sky-400" />
                                <span className="truncate">{property.project.name}</span>
                            </RuvarBadge>
                        </div>
                    )}
                </Link>

                {/* Content */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2.5">
                        {displayLocation && (
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                <MapPin className="size-3.5 shrink-0 text-sky-400/80" />
                                <span className="truncate">{displayLocation}</span>
                            </p>
                        )}

                        <Link href={detailHref} className="block">
                            <h3 className="line-clamp-2 text-lg font-bold tracking-tight text-white transition-colors group-hover:text-sky-300">
                                {property.name}
                            </h3>
                        </Link>

                        {property.short_description && (
                            <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                                {property.short_description}
                            </p>
                        )}

                        {/* Price */}
                        <div className="pt-0.5">
                            {showDeal && formattedDealPrice ? (
                                <div className="flex flex-wrap items-baseline gap-2.5">
                                    <span className="text-xl font-black tabular-nums text-emerald-400">
                                        {formattedDealPrice}
                                    </span>
                                    <span className="text-xs font-semibold line-through tabular-nums text-slate-500">
                                        {formattedPrice}
                                    </span>
                                </div>
                            ) : (
                                <span className="text-xl font-black tabular-nums text-white">
                                    {formattedPrice}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Specs Bar */}
                    <div className="space-y-4 border-t border-white/10 pt-3.5">
                        <div className="grid grid-cols-4 gap-2 text-xs text-slate-300">
                            <div className="flex items-center gap-1.5" title="Habitaciones">
                                <BedDouble className="size-3.5 shrink-0 text-slate-400" />
                                <span className="font-semibold tabular-nums">
                                    {property.bedrooms}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5" title="Baños">
                                <Bath className="size-3.5 shrink-0 text-slate-400" />
                                <span className="font-semibold tabular-nums">
                                    {property.bathrooms}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5" title="Área">
                                <Ruler className="size-3.5 shrink-0 text-slate-400" />
                                <span className="truncate font-semibold tabular-nums">
                                    {areaDisplay}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5" title="Estacionamientos">
                                <Car className="size-3.5 shrink-0 text-slate-400" />
                                <span className="font-semibold tabular-nums">
                                    {property.garage_capacity}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <RuvarButton
                                href={detailHref}
                                variant="subtle"
                                size="md"
                                className="flex-1"
                            >
                                <span>Ver Detalles</span>
                                <ArrowUpRight className="size-3.5" />
                            </RuvarButton>

                            <ShareDropdown
                                payload={sharePayload}
                                entityLabel={property.name}
                                variant="icon"
                                size="md"
                            />
                        </div>
                    </div>
                </div>
            </RuvarSurface>
        </article>
    );
}
