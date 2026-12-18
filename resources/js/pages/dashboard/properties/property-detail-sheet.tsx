import {
    Bath,
    BedDouble,
    Building2,
    CalendarClock,
    Car,
    CheckCircle2,
    ExternalLink,
    FolderKanban,
    Globe,
    Layers,
    MapPin,
    Pencil,
    Ruler,
    ScrollText,
    Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { PropertyIcon } from "./property-icons";
import { PropertyPrice } from "./property-price";
import type { PropertyItem } from "./types";

interface PropertyDetailSheetProps {
    property: PropertyItem | null;
    onOpenChange: (open: boolean) => void;
    canManage: boolean;
    onEdit?: (property: PropertyItem) => void;
}

export function PropertyDetailSheet({
    property,
    onOpenChange,
    canManage,
    onEdit,
}: PropertyDetailSheetProps) {
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);

    useEffect(() => {
        setActiveImageUrl(property?.cover_image_url ?? property?.images[0]?.url ?? null);
    }, [property]);

    return (
        <Sheet open={Boolean(property)} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-2xl sm:p-8 lg:max-w-3xl dark:bg-[#0d1627]"
            >
                {property && (
                    <>
                        <div className="space-y-6">
                            <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                                            property.listing_type === "sale"
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                        }`}
                                    >
                                        {property.listing_type_label}
                                    </span>

                                    <span
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                            property.is_active
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                        }`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${
                                                property.is_active
                                                    ? "bg-emerald-500"
                                                    : "bg-slate-400"
                                            }`}
                                        />
                                        {property.is_active ? "Activa" : "Inactiva"}
                                    </span>

                                    {property.deleted_at && (
                                        <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                                            Archivada
                                        </span>
                                    )}

                                    {property.project && (
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                                property.project.is_archived
                                                    ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                                    : "bg-slate-100 text-[#0b1a30] dark:bg-slate-800 dark:text-slate-200"
                                            }`}
                                        >
                                            <FolderKanban className="size-3" />
                                            <span>{property.project.name}</span>
                                            {property.project.is_archived && (
                                                <span className="rounded bg-amber-200/70 px-1 text-[10px] dark:bg-amber-900">
                                                    Archivado
                                                </span>
                                            )}
                                        </span>
                                    )}

                                    {!property.project && property.deleted_project_name && (
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                                            <FolderKanban className="size-3" />
                                            <span className="line-through opacity-80">
                                                {property.deleted_project_name}
                                            </span>
                                            <span>· Eliminado</span>
                                        </span>
                                    )}
                                </div>

                                <SheetTitle className="mt-2 text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                    {property.name}
                                </SheetTitle>

                                <SheetDescription asChild>
                                    <div className="space-y-1.5 pt-1">
                                        {property.address && (
                                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                <MapPin className="size-3.5 text-sky-500" />
                                                <span>{property.address}</span>
                                            </div>
                                        )}
                                        {property.project && (
                                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                                <MapPin className="size-3.5 text-slate-400" />
                                                <span>
                                                    Proyecto: {property.project.name} (
                                                    {property.project.location})
                                                </span>
                                            </div>
                                        )}
                                        <PropertyPrice
                                            price={property.price}
                                            currency={property.currency}
                                            listingType={property.listing_type}
                                            hasDeal={property.has_deal}
                                            dealPrice={property.deal_price}
                                            size="detail"
                                        />
                                    </div>
                                </SheetDescription>
                            </SheetHeader>

                            {/* Gallery */}
                            {property.images.length > 0 ? (
                                <div className="space-y-2.5">
                                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                                        <img
                                            src={activeImageUrl || property.images[0].url}
                                            alt={property.name}
                                            className="h-64 w-full object-cover"
                                        />
                                    </div>
                                    {property.images.length > 1 && (
                                        <div className="flex gap-2 overflow-x-auto pb-1">
                                            {property.images.map((image) => {
                                                const isActive =
                                                    (activeImageUrl || property.images[0].url) ===
                                                    image.url;

                                                return (
                                                    <button
                                                        key={image.id}
                                                        type="button"
                                                        onClick={() => setActiveImageUrl(image.url)}
                                                        className={`shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                                                            isActive
                                                                ? "border-[#0b1a30] ring-2 ring-[#0b1a30]/30 dark:border-blue-400"
                                                                : "border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700"
                                                        }`}
                                                    >
                                                        <img
                                                            src={image.url}
                                                            alt={
                                                                image.original_name || property.name
                                                            }
                                                            className="size-16 object-cover"
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-slate-900/40">
                                    <Building2 className="size-8" />
                                    <span className="mt-2 text-xs">Sin imágenes registradas</span>
                                </div>
                            )}

                            {/* Descripción y SEO */}
                            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-slate-900/30">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        Descripción
                                    </h4>
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                                        <Globe className="size-3" />
                                        Meta SEO vinculada
                                    </span>
                                </div>
                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    {property.description || "Sin descripción registrada."}
                                </p>
                            </div>

                            {/* Key Specs */}
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                                        <BedDouble className="size-3.5" />
                                        <span>Habitaciones</span>
                                    </div>
                                    <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                        {property.bedrooms}
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                                        <Bath className="size-3.5" />
                                        <span>Baños</span>
                                    </div>
                                    <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                        {property.bathrooms}
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                                        <Layers className="size-3.5" />
                                        <span>Pisos</span>
                                    </div>
                                    <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                        {property.floors}
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                                        <Car className="size-3.5" />
                                        <span>Garaje</span>
                                    </div>
                                    <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                        {property.garage_capacity}{" "}
                                        {property.garage_capacity === 1 ? "carro" : "carros"}
                                    </div>
                                </div>
                            </div>

                            {/* Areas */}
                            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-slate-900/30">
                                <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    <Ruler className="size-4" />
                                    <span>Dimensiones</span>
                                </div>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div>
                                        <span className="text-[11px] font-semibold uppercase text-slate-400">
                                            Terreno (Varas²)
                                        </span>
                                        <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                            {property.area_v2.toLocaleString("en-US", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}{" "}
                                            v²
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-semibold uppercase text-slate-400">
                                            Terreno (Metros²)
                                        </span>
                                        <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                            {property.area_m2.toLocaleString("en-US", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}{" "}
                                            m²
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-semibold uppercase text-slate-400">
                                            Área de Construcción
                                        </span>
                                        <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                            {property.construction_area_m2 !== null
                                                ? `${property.construction_area_m2.toLocaleString(
                                                      "en-US",
                                                      {
                                                          minimumFractionDigits: 2,
                                                          maximumFractionDigits: 2,
                                                      },
                                                  )} m²`
                                                : "No especificada"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Amenities */}
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    <Sparkles className="size-4" />
                                    <span>Amenidades ({property.amenities.length})</span>
                                </div>
                                {property.amenities.length === 0 ? (
                                    <p className="text-xs text-slate-400">
                                        Sin amenidades registradas.
                                    </p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {property.amenities.map((amenity, idx) => (
                                            <span
                                                key={`${amenity.label}-${idx}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                            >
                                                {amenity.icon ? (
                                                    <PropertyIcon
                                                        name={amenity.icon}
                                                        className="size-3.5 text-[#0b1a30] dark:text-blue-400"
                                                    />
                                                ) : (
                                                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                                                )}
                                                <span>{amenity.label}</span>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Rental Rules */}
                            {property.listing_type === "rent" && (
                                <div className="space-y-2.5 rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                                        <ScrollText className="size-4" />
                                        <span>
                                            Reglas de Alquiler ({property.rental_rules.length})
                                        </span>
                                    </div>
                                    {property.rental_rules.length === 0 ? (
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Sin reglas específicas registradas.
                                        </p>
                                    ) : (
                                        <ul className="space-y-2">
                                            {property.rental_rules.map((rule, idx) => (
                                                <li
                                                    key={`${rule.label}-${idx}`}
                                                    className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200"
                                                >
                                                    {rule.icon ? (
                                                        <PropertyIcon
                                                            name={rule.icon}
                                                            className="size-4 shrink-0 text-blue-700 dark:text-blue-300"
                                                        />
                                                    ) : (
                                                        <span className="size-1.5 shrink-0 rounded-full bg-blue-500" />
                                                    )}
                                                    <span>{rule.label}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}

                            {/* Timestamps */}
                            <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-[11px] text-slate-400 dark:border-white/10">
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarClock className="size-3.5" />
                                    Creada:{" "}
                                    <strong className="text-slate-600 dark:text-slate-300">
                                        {property.created_at}
                                    </strong>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarClock className="size-3.5" />
                                    Actualizada:{" "}
                                    <strong className="text-slate-600 dark:text-slate-300">
                                        {property.updated_at}
                                    </strong>
                                </span>
                            </div>
                        </div>

                        <SheetFooter className="mt-6 flex flex-row justify-end gap-2 border-t border-slate-100 pt-5 dark:border-white/10">
                            {!property.deleted_at && (
                                <a
                                    href={
                                        property.property_type === "local"
                                            ? `/locales/${property.slug}`
                                            : `/propiedades/${property.slug}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                >
                                    <ExternalLink className="size-3.5" />
                                    <span>Ver Ficha Pública</span>
                                </a>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                className="rounded-xl border-slate-200 text-xs dark:border-slate-700 cursor-pointer"
                            >
                                Cerrar
                            </Button>
                            {canManage && !property.deleted_at && onEdit && (
                                <Button
                                    type="button"
                                    onClick={() => {
                                        onOpenChange(false);
                                        onEdit(property);
                                    }}
                                    className="rounded-xl bg-[#0b1a30] text-xs font-bold text-white hover:bg-[#15233c] cursor-pointer"
                                >
                                    <Pencil className="mr-1.5 size-3.5" />
                                    {property.property_type === "local"
                                        ? "Editar Local"
                                        : "Editar Propiedad"}
                                </Button>
                            )}
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
