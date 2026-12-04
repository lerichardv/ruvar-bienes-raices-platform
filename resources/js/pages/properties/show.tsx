import { Head } from "@inertiajs/react";
import {
    Bath,
    BedDouble,
    Building2,
    Car,
    CheckCircle2,
    FolderKanban,
    Layers,
    MapPin,
    Ruler,
    ScrollText,
    Sparkles,
} from "lucide-react";
import { useState } from "react";
import { PublicNavbar } from "@/components/public";
import { PropertyIcon } from "./property-icons";
import { PropertyPrice } from "./property-price";
import type { PropertyItem } from "./types";

interface Props {
    property: PropertyItem;
}

export default function PropertyShow({ property }: Props) {
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(
        property.cover_image_url ?? property.images[0]?.url ?? null,
    );

    const pageTitle = `${property.name} - Ruvar Bienes Raíces`;
    const metaDescription = property.seo_description;
    const ogImage = property.seo_image_url ?? property.cover_image_url;

    return (
        <>
            <Head title={pageTitle}>
                <meta head-key="description" name="description" content={metaDescription} />
                <meta head-key="og:type" property="og:type" content="website" />
                <meta head-key="og:title" property="og:title" content={pageTitle} />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={metaDescription}
                />
                {ogImage && <meta head-key="og:image" property="og:image" content={ogImage} />}
            </Head>

            <div className="ruvar-public-site flex min-h-screen flex-col bg-[#f8fafc] text-slate-800 dark:bg-[#070e1c] dark:text-slate-100">
                {/* Shared Public Header */}
                <PublicNavbar variant="solid" />

                {/* Main Content */}
                <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6 py-8 md:px-10 md:py-12">
                    {/* Top Meta & H1 */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                                        property.listing_type === "sale"
                                            ? "bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300"
                                            : "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                                    }`}
                                >
                                    {property.listing_type_label}
                                </span>

                                {property.has_deal && property.deal_price !== null && (
                                    <span className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold uppercase text-white">
                                        Oferta Especial
                                    </span>
                                )}

                                {!property.is_active && (
                                    <span className="inline-flex items-center rounded-lg bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                        Vista previa (Inactiva)
                                    </span>
                                )}

                                {property.project && (
                                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-[#0b1a30] dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200">
                                        <FolderKanban className="size-3.5 text-slate-400" />
                                        <span>{property.project.name}</span>
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl font-bold uppercase tracking-tight text-[#0b1a30] sm:text-4xl dark:text-white">
                                {property.name}
                            </h1>

                            {property.project && (
                                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    <MapPin className="size-3.5 text-slate-400" />
                                    <span>{property.project.location}</span>
                                </p>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {property.listing_type === "rent" ? "Renta Mensual" : "Precio"}
                            </span>
                            <PropertyPrice
                                price={property.price}
                                currency={property.currency}
                                listingType={property.listing_type}
                                hasDeal={property.has_deal}
                                dealPrice={property.deal_price}
                                size="detail"
                            />
                        </div>
                    </div>

                    {/* Gallery */}
                    {property.images.length > 0 ? (
                        <div className="space-y-3">
                            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-xs dark:border-white/10 dark:bg-slate-900">
                                <img
                                    src={activeImageUrl || property.images[0].url}
                                    alt={property.name}
                                    className="h-72 w-full object-cover sm:h-[440px]"
                                />
                            </div>
                            {property.images.length > 1 && (
                                <div className="flex gap-2.5 overflow-x-auto pb-1">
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
                                                    alt={image.original_name || property.name}
                                                    className="size-20 object-cover"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white text-slate-400 dark:border-white/10 dark:bg-[#0d1627]">
                            <Building2 className="size-10" />
                            <span className="mt-2 text-xs">Sin imágenes registradas</span>
                        </div>
                    )}

                    {/* Description + Key Specs */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            {/* Description */}
                            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    Descripción de la Propiedad
                                </h2>
                                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                    {property.description || property.seo_description}
                                </p>
                            </section>

                            {/* Amenities */}
                            {property.amenities.length > 0 && (
                                <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                                    <div className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        <Sparkles className="size-4" />
                                        <span>Amenidades ({property.amenities.length})</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2.5">
                                        {property.amenities.map((amenity, idx) => (
                                            <span
                                                key={`${amenity.label}-${idx}`}
                                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                            >
                                                {amenity.icon ? (
                                                    <PropertyIcon
                                                        name={amenity.icon}
                                                        className="size-4 text-[#0b1a30] dark:text-blue-400"
                                                    />
                                                ) : (
                                                    <CheckCircle2 className="size-4 text-emerald-500" />
                                                )}
                                                <span>{amenity.label}</span>
                                            </span>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Rental Rules */}
                            {property.listing_type === "rent" &&
                                property.rental_rules.length > 0 && (
                                    <section className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-6 dark:border-blue-900/40 dark:bg-blue-950/20">
                                        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                                            <ScrollText className="size-4" />
                                            <span>Reglas de Alquiler</span>
                                        </div>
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
                                    </section>
                                )}
                        </div>

                        {/* Sidebar Specs */}
                        <aside className="space-y-4">
                            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                                <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    Especificaciones
                                </h2>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                                            <BedDouble className="size-3.5" />
                                            <span>Habitaciones</span>
                                        </div>
                                        <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                            {property.bedrooms}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                                            <Bath className="size-3.5" />
                                            <span>Baños</span>
                                        </div>
                                        <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                            {property.bathrooms}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                                            <Layers className="size-3.5" />
                                            <span>Pisos</span>
                                        </div>
                                        <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                            {property.floors}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                                            <Car className="size-3.5" />
                                            <span>Garaje</span>
                                        </div>
                                        <div className="mt-1 text-lg font-black tabular-nums text-slate-900 dark:text-white">
                                            {property.garage_capacity}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 dark:border-white/10">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        <Ruler className="size-4" />
                                        <span>Dimensiones</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-500">Terreno (v²)</span>
                                        <strong className="tabular-nums text-slate-900 dark:text-white">
                                            {property.area_v2.toLocaleString("en-US", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}{" "}
                                            v²
                                        </strong>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-500">Terreno (m²)</span>
                                        <strong className="tabular-nums text-slate-900 dark:text-white">
                                            {property.area_m2.toLocaleString("en-US", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}{" "}
                                            m²
                                        </strong>
                                    </div>
                                    {property.construction_area_m2 !== null && (
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-500">Construcción</span>
                                            <strong className="tabular-nums text-slate-900 dark:text-white">
                                                {property.construction_area_m2.toLocaleString(
                                                    "en-US",
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    },
                                                )}{" "}
                                                m²
                                            </strong>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </aside>
                    </div>
                </main>
            </div>
        </>
    );
}
