import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowUpRight,
    Bath,
    BedDouble,
    Building2,
    Calculator,
    Car,
    CheckCircle2,
    FolderKanban,
    Layers,
    MapPin,
    MessageCircle,
    Ruler,
    ScrollText,
    Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
    ShareDropdown,
} from "@/components/public";
import { PropertiesCarousel } from "@/components/showcase/properties-carousel";
import { buildPropertySharePayload } from "@/lib/share";
import { buildWhatsAppHref, resolvePrimaryOgImage, resolvePublicUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import { formatPropertyPrice, type PropertyItem } from "@/types/real-estate";

interface Props {
    property: PropertyItem;
    similarProperties: PropertyItem[];
}

export default function PropertyShow({ property, similarProperties }: Props) {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(
        property.cover_image_url ?? property.images[0]?.url ?? null,
    );

    useEffect(() => {
        setActiveImageUrl(property.cover_image_url ?? property.images[0]?.url ?? null);
    }, [property]);

    const pageTitle = `${property.name} - Ruvar Bienes Raíces`;
    const metaDescription = property.seo_description;
    const ogImage = resolvePrimaryOgImage(property);

    const showDeal = property.has_deal && property.deal_price !== null;
    const formattedOriginalPrice = formatPropertyPrice(
        property.price,
        property.currency,
        property.listing_type,
    );
    const formattedDealPrice = showDeal
        ? formatPropertyPrice(property.deal_price!, property.currency, property.listing_type)
        : null;
    const effectivePrice = formattedDealPrice ?? formattedOriginalPrice;

    const propertyUrl = resolvePublicUrl(`/propiedades/${property.slug}`);
    const sharePayload = buildPropertySharePayload(property);
    const whatsappMessage = [
        `Hola, me interesa la propiedad *${property.name}* (${property.listing_type_label}).`,
        `Precio: ${effectivePrice}`,
        property.address ? `Dirección: ${property.address}` : null,
        property.project
            ? `Proyecto / Ubicación: ${property.project.name} (${property.project.location})`
            : null,
        `Enlace: ${propertyUrl}`,
    ]
        .filter(Boolean)
        .join("\n");

    const contactTarget = buildWhatsAppHref(siteSettings, whatsappMessage);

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

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col bg-[#060b16] text-slate-100 antialiased selection:bg-sky-400/25 selection:text-white"
            >
                <PublicNavbar variant="solid" />

                <main className="flex-1">
                    <div className="mx-auto w-full max-w-6xl space-y-8 px-6 py-10 md:px-12 md:py-14">
                        {/* Back Link */}
                        <div className="flex flex-wrap items-center gap-3">
                            <RuvarButton href="/propiedades" variant="subtle" size="sm">
                                <ArrowLeft className="size-3.5" />
                                <span>Volver a Propiedades</span>
                            </RuvarButton>

                            {property.project && (
                                <RuvarButton
                                    href={`/proyectos/${property.project.slug}`}
                                    variant="outline"
                                    size="sm"
                                >
                                    <FolderKanban className="size-3.5 text-sky-400" />
                                    <span>Proyecto: {property.project.name}</span>
                                    <ArrowUpRight className="size-3.5" />
                                </RuvarButton>
                            )}
                        </div>

                        {/* Top Meta, Title & Price + WhatsApp CTA */}
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <RuvarBadge
                                        tone={property.listing_type === "sale" ? "emerald" : "sky"}
                                    >
                                        {property.listing_type_label}
                                    </RuvarBadge>

                                    {showDeal && (
                                        <RuvarBadge tone="solid-emerald">
                                            Oferta Especial
                                        </RuvarBadge>
                                    )}

                                    {!property.is_active && (
                                        <RuvarBadge tone="dark">Vista previa (Inactiva)</RuvarBadge>
                                    )}

                                    {property.project && (
                                        <Link
                                            href={`/proyectos/${property.project.slug}`}
                                            className="transition-opacity hover:opacity-85"
                                        >
                                            <RuvarBadge tone="neutral">
                                                <FolderKanban className="size-3.5 text-sky-400" />
                                                <span>{property.project.name}</span>
                                            </RuvarBadge>
                                        </Link>
                                    )}
                                </div>

                                <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                    {property.name}
                                </h1>

                                {(property.address || property.project) && (
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        <MapPin className="size-4 text-sky-400" />
                                        <span>
                                            {property.address && property.project
                                                ? `${property.address} · ${property.project.location}`
                                                : property.address || property.project?.location}
                                        </span>
                                    </p>
                                )}
                            </div>

                            <RuvarSurface
                                chamfer="14px"
                                className="shrink-0"
                                innerClassName="flex flex-col gap-4 px-6 py-5 sm:min-w-[300px]"
                            >
                                <div>
                                    <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        {property.listing_type === "rent"
                                            ? "Renta Mensual"
                                            : "Precio"}
                                    </span>

                                    {showDeal && formattedDealPrice ? (
                                        <div className="mt-1 flex flex-col">
                                            <span className="text-xs font-semibold line-through tabular-nums text-slate-500">
                                                {formattedOriginalPrice}
                                            </span>
                                            <span className="text-2xl font-bold tabular-nums text-emerald-400">
                                                {formattedDealPrice}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="mt-1 block text-2xl font-bold tabular-nums text-white">
                                            {formattedOriginalPrice}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {contactTarget && (
                                        <RuvarButton
                                            href={contactTarget.href}
                                            openInNewTab={contactTarget.isExternal}
                                            variant="primary"
                                            size="md"
                                            className="w-full"
                                        >
                                            <MessageCircle className="size-4 text-emerald-700" />
                                            <span>Contactar por WhatsApp</span>
                                            <ArrowUpRight className="size-4" />
                                        </RuvarButton>
                                    )}

                                    {property.listing_type === "sale" && (
                                        <RuvarButton
                                            href={`/calculadora?propiedad=${property.slug}`}
                                            variant="institutional"
                                            size="md"
                                            className="w-full"
                                        >
                                            <Calculator className="size-4 text-sky-300" />
                                            <span>Estimar Cuota</span>
                                            <ArrowUpRight className="size-4" />
                                        </RuvarButton>
                                    )}

                                    <ShareDropdown
                                        payload={sharePayload}
                                        entityLabel={property.name}
                                        variant="button"
                                        size="md"
                                        label="Compartir Propiedad"
                                        className="w-full"
                                    />
                                </div>
                            </RuvarSurface>
                        </div>

                        {/* Gallery */}
                        {property.images.length > 0 ? (
                            <div className="space-y-3">
                                <RuvarSurface chamfer="18px" innerClassName="overflow-hidden">
                                    <div className="relative aspect-[16/9] w-full bg-[#070e1c] sm:max-h-[520px]">
                                        <img
                                            src={activeImageUrl || property.images[0].url}
                                            alt={property.name}
                                            fetchPriority="high"
                                            className="size-full object-cover"
                                        />
                                    </div>
                                </RuvarSurface>

                                {property.images.length > 1 && (
                                    <div className="flex gap-3 overflow-x-auto pb-1">
                                        {property.images.map((image) => {
                                            const isActive =
                                                (activeImageUrl || property.images[0].url) ===
                                                image.url;

                                            return (
                                                <button
                                                    key={image.id}
                                                    type="button"
                                                    onClick={() => setActiveImageUrl(image.url)}
                                                    style={
                                                        {
                                                            "--ruvar-chamfer": "8px",
                                                        } as React.CSSProperties
                                                    }
                                                    className={`ruvar-chamfer shrink-0 cursor-pointer p-[1.5px] transition-all ${
                                                        isActive
                                                            ? "bg-sky-400"
                                                            : "bg-white/15 opacity-65 hover:opacity-100"
                                                    }`}
                                                >
                                                    <span className="ruvar-chamfer-inner block size-20 overflow-hidden bg-[#070e1c] sm:h-20 sm:w-28">
                                                        <img
                                                            src={image.url}
                                                            alt={
                                                                image.original_name || property.name
                                                            }
                                                            className="size-full object-cover"
                                                        />
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <RuvarSurface
                                chamfer="16px"
                                innerClassName="flex h-64 flex-col items-center justify-center text-slate-500"
                            >
                                <Building2 className="size-10" />
                                <span className="mt-2 text-xs">Sin imágenes registradas</span>
                            </RuvarSurface>
                        )}

                        {/* Description + Key Specs */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <div className="space-y-6 lg:col-span-2">
                                {/* Description */}
                                <RuvarSurface chamfer="16px" innerClassName="space-y-3 p-6 sm:p-8">
                                    <h2 className="text-xs font-bold uppercase tracking-widest text-sky-300">
                                        Descripción de la Propiedad
                                    </h2>
                                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-base">
                                        {property.description || property.seo_description}
                                    </p>
                                </RuvarSurface>

                                {/* Amenities */}
                                {property.amenities.length > 0 && (
                                    <RuvarSurface
                                        chamfer="16px"
                                        innerClassName="space-y-4 p-6 sm:p-8"
                                    >
                                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
                                            <Sparkles className="size-4" />
                                            <span>Amenidades ({property.amenities.length})</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2.5">
                                            {property.amenities.map((amenity, idx) => (
                                                <RuvarBadge
                                                    key={`${amenity.label}-${idx}`}
                                                    tone="neutral"
                                                >
                                                    {amenity.icon ? (
                                                        <LucideIconByName
                                                            name={amenity.icon}
                                                            className="size-3.5 text-sky-400"
                                                        />
                                                    ) : (
                                                        <CheckCircle2 className="size-3.5 text-emerald-400" />
                                                    )}
                                                    <span>{amenity.label}</span>
                                                </RuvarBadge>
                                            ))}
                                        </div>
                                    </RuvarSurface>
                                )}

                                {/* Rental Rules */}
                                {property.listing_type === "rent" &&
                                    property.rental_rules.length > 0 && (
                                        <RuvarSurface
                                            chamfer="16px"
                                            innerClassName="space-y-3 p-6 sm:p-8"
                                        >
                                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
                                                <ScrollText className="size-4" />
                                                <span>Reglas de Alquiler</span>
                                            </div>
                                            <ul className="space-y-2.5">
                                                {property.rental_rules.map((rule, idx) => (
                                                    <li
                                                        key={`${rule.label}-${idx}`}
                                                        className="flex items-center gap-2.5 text-xs font-medium text-slate-300 sm:text-sm"
                                                    >
                                                        {rule.icon ? (
                                                            <LucideIconByName
                                                                name={rule.icon}
                                                                className="size-4 shrink-0 text-sky-400"
                                                            />
                                                        ) : (
                                                            <span className="size-1.5 shrink-0 bg-sky-400" />
                                                        )}
                                                        <span>{rule.label}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </RuvarSurface>
                                    )}
                            </div>

                            {/* Sidebar Specs */}
                            <aside className="space-y-4">
                                <RuvarSurface chamfer="16px" innerClassName="p-6">
                                    <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-sky-300">
                                        Especificaciones
                                    </h2>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="border border-white/10 bg-[#070e1c] p-3.5">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                <BedDouble className="size-3.5 text-sky-400" />
                                                <span>Habitaciones</span>
                                            </div>
                                            <div className="mt-1.5 text-xl font-bold tabular-nums text-white">
                                                {property.bedrooms}
                                            </div>
                                        </div>
                                        <div className="border border-white/10 bg-[#070e1c] p-3.5">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                <Bath className="size-3.5 text-sky-400" />
                                                <span>Baños</span>
                                            </div>
                                            <div className="mt-1.5 text-xl font-bold tabular-nums text-white">
                                                {property.bathrooms}
                                            </div>
                                        </div>
                                        <div className="border border-white/10 bg-[#070e1c] p-3.5">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                <Layers className="size-3.5 text-sky-400" />
                                                <span>Pisos</span>
                                            </div>
                                            <div className="mt-1.5 text-xl font-bold tabular-nums text-white">
                                                {property.floors}
                                            </div>
                                        </div>
                                        <div className="border border-white/10 bg-[#070e1c] p-3.5">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                <Car className="size-3.5 text-sky-400" />
                                                <span>Garaje</span>
                                            </div>
                                            <div className="mt-1.5 text-xl font-bold tabular-nums text-white">
                                                {property.garage_capacity}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
                                            <Ruler className="size-4" />
                                            <span>Dimensiones</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">Terreno (v²)</span>
                                            <strong className="tabular-nums text-white">
                                                {property.area_v2.toLocaleString("en-US", {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}{" "}
                                                v²
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">Terreno (m²)</span>
                                            <strong className="tabular-nums text-white">
                                                {property.area_m2.toLocaleString("en-US", {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}{" "}
                                                m²
                                            </strong>
                                        </div>
                                        {property.construction_area_m2 !== null && (
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400">Construcción</span>
                                                <strong className="tabular-nums text-white">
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

                                    {contactTarget && (
                                        <div className="mt-5 border-t border-white/10 pt-5">
                                            <RuvarButton
                                                href={contactTarget.href}
                                                openInNewTab={contactTarget.isExternal}
                                                variant="institutional"
                                                size="md"
                                                className="w-full"
                                            >
                                                <MessageCircle className="size-4 text-emerald-400" />
                                                <span>Solicitar Información</span>
                                                <ArrowUpRight className="size-4" />
                                            </RuvarButton>
                                        </div>
                                    )}
                                </RuvarSurface>
                            </aside>
                        </div>
                    </div>

                    {/* Similar / Other Properties Carousel */}
                    <PropertiesCarousel properties={similarProperties} />
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
