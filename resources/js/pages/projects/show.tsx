import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowUpRight,
    Bath,
    BedDouble,
    Building2,
    CheckCircle2,
    ChevronDown,
    FolderKanban,
    HelpCircle,
    MapPin,
    MessageCircle,
    Ruler,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { useState } from "react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { RichTextContent } from "@/components/rich-text-content";
import {
    PrequalificationSheet,
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
    ShareDropdown,
} from "@/components/public";
import { GalleryStage } from "@/components/showcase/gallery-stage";
import { buildProjectSharePayload } from "@/lib/share";
import { buildWhatsAppHref, resolvePrimaryOgImage, resolvePublicUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import { formatPropertyPrice, type ProjectItem, type PropertyItem } from "@/types/real-estate";

interface ProjectShowProps {
    project: ProjectItem;
    properties: PropertyItem[];
}

export default function ProjectShow({ project, properties }: ProjectShowProps) {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const [prequalificationOpen, setPrequalificationOpen] = useState(false);
    const [openFaqId, setOpenFaqId] = useState<number | null>(project.faqs?.[0]?.id ?? null);

    const pageTitle = `${project.name} - Ruvar Bienes Raíces`;
    const metaDescription =
        project.seo_description?.trim() ||
        project.description?.trim() ||
        `${project.name} en ${project.location} — Proyecto exclusivo de RUVAR Bienes Raíces.`;
    const ogImage = resolvePrimaryOgImage(project);

    const projectUrl = resolvePublicUrl(`/proyectos/${project.slug}`);
    const sharePayload = buildProjectSharePayload(project);
    const contactTarget = buildWhatsAppHref(
        siteSettings,
        `Hola, me interesa recibir más información sobre el proyecto *${project.name}* (${project.location}).\n\nEnlace: ${projectUrl}`,
    );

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
                className="ruvar-public-site dark flex min-h-screen flex-col overflow-x-clip bg-[#060b16] text-slate-100 antialiased selection:bg-sky-400/25 selection:text-white"
            >
                <PublicNavbar variant="solid" />

                <main className="ruvar-page-enter min-w-0 flex-1 overflow-x-clip">
                    <div className="mx-auto w-full max-w-6xl space-y-10 px-6 py-10 md:px-12 md:py-14">
                        {/* Top Navigation + Title */}
                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <RuvarButton href="/proyectos" variant="subtle" size="sm">
                                    <ArrowLeft className="size-3.5" />
                                    <span>Volver a Proyectos</span>
                                </RuvarButton>

                                <ShareDropdown
                                    payload={sharePayload}
                                    entityLabel={project.name}
                                    variant="button"
                                    size="sm"
                                    label="Compartir"
                                />
                            </div>

                            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                                <div className="min-w-0 flex-1 space-y-3">
                                    <div className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.22em] text-sky-400 sm:text-base">
                                        <FolderKanban className="size-4 sm:size-5" />
                                        <span>Proyecto Inmobiliario</span>
                                    </div>

                                    <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        {project.name}
                                    </h1>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        {project.location && (
                                            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                <MapPin className="size-4 text-sky-400" />
                                                <span>{project.location}</span>
                                            </p>
                                        )}

                                        <RuvarBadge tone="emerald">
                                            <Building2 className="size-3.5" />
                                            <span>
                                                {properties.length}{" "}
                                                {properties.length === 1
                                                    ? "Unidad Disponible"
                                                    : "Unidades Disponibles"}
                                            </span>
                                        </RuvarBadge>

                                        {!project.is_active && (
                                            <RuvarBadge tone="dark">
                                                Vista previa (Inactivo)
                                            </RuvarBadge>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-3">
                                    <RuvarButton
                                        type="button"
                                        variant="institutional"
                                        size="lg"
                                        onClick={() => setPrequalificationOpen(true)}
                                    >
                                        <ShieldCheck className="size-4 text-sky-300" />
                                        <span>Precalificar</span>
                                    </RuvarButton>

                                    {contactTarget && (
                                        <RuvarButton
                                            href={contactTarget.href}
                                            openInNewTab={contactTarget.isExternal}
                                            variant="primary"
                                            size="lg"
                                        >
                                            <MessageCircle className="size-4 text-emerald-700" />
                                            <span>Consultar Proyecto</span>
                                            <ArrowUpRight className="size-4" />
                                        </RuvarButton>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Gallery */}
                        <GalleryStage
                            items={project.images}
                            entityName={project.name}
                            emptyIcon={<FolderKanban className="size-10" />}
                            emptyLabel="Sin multimedia registrada"
                            stageClassName="relative aspect-[16/9] w-full bg-[#070e1c]"
                        />

                        {/* Description & Amenities */}
                        <div className="flex flex-col items-stretch gap-6">
                            <div className="space-y-4 py-2">
                                <h2 className="text-xs font-bold uppercase tracking-widest text-sky-300">
                                    Visión del Proyecto
                                </h2>
                                <RichTextContent
                                    content={project.description || metaDescription}
                                />
                            </div>

                            <div>
                                <RuvarSurface chamfer="16px" innerClassName="space-y-4 p-6">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
                                        <Sparkles className="size-4" />
                                        <span>Amenidades ({project.amenities.length})</span>
                                    </div>

                                    {project.amenities.length === 0 ? (
                                        <p className="text-xs text-slate-400">
                                            Amenidades arquitectónicas y exclusivas integradas.
                                        </p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {project.amenities.map((amenity, idx) => (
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
                                    )}
                                </RuvarSurface>
                            </div>
                        </div>
                    </div>

                    {/* Project Properties Table */}
                    <section
                        id="propiedades-proyecto"
                        className="border-t border-white/10 py-14 md:py-20"
                    >
                        <div className="mx-auto w-full max-w-7xl space-y-8 px-6 md:px-12">
                            <div className="space-y-2.5">
                                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                                    <Building2 className="size-3.5" />
                                    <span>Unidades en este Desarrollo</span>
                                </div>
                                <h2 className="text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                                    Propiedades en {project.name}
                                </h2>
                                <p className="max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                    Explora cada modelo o unidad disponible dentro de este proyecto,
                                    su cantidad de unidades y solicita información directamente.
                                </p>
                            </div>

                            {properties.length === 0 ? (
                                <RuvarSurface
                                    chamfer="16px"
                                    innerClassName="flex flex-col items-center justify-center p-12 text-center"
                                >
                                    <Building2 className="size-10 text-slate-500" />
                                    <p className="mt-3 text-sm font-semibold text-white">
                                        Próximamente unidades disponibles en {project.name}
                                    </p>
                                </RuvarSurface>
                            ) : (
                                <RuvarSurface chamfer="16px" innerClassName="overflow-hidden p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-white/10 bg-[#070e1c] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                    <th className="px-6 py-4">Propiedad</th>
                                                    <th className="px-4 py-4 text-center">
                                                        Cantidad
                                                    </th>
                                                    <th className="px-4 py-4">Especificaciones</th>
                                                    <th className="px-4 py-4">Precio</th>
                                                    <th className="px-6 py-4 text-right">
                                                        Acciones
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {properties.map((property) => {
                                                    const showDeal =
                                                        property.has_deal &&
                                                        property.deal_price !== null;
                                                    const originalPrice = formatPropertyPrice(
                                                        property.price,
                                                        property.currency,
                                                        property.listing_type,
                                                    );
                                                    const dealPrice =
                                                        showDeal && property.deal_price !== null
                                                            ? formatPropertyPrice(
                                                                  property.deal_price,
                                                                  property.currency,
                                                                  property.listing_type,
                                                              )
                                                            : null;
                                                    const rowContact = buildWhatsAppHref(
                                                        siteSettings,
                                                        `Hola, me gustaría solicitar información sobre la propiedad "${property.name}" del proyecto "${project.name}".`,
                                                    );

                                                    return (
                                                        <tr
                                                            key={property.id}
                                                            className="transition-colors hover:bg-white/[0.03]"
                                                        >
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center gap-3.5">
                                                                    <div className="size-14 shrink-0 overflow-hidden border border-white/10 bg-[#070e1c]">
                                                                        {property.cover_image_url ? (
                                                                            <img
                                                                                src={
                                                                                    property.cover_image_url
                                                                                }
                                                                                alt={property.name}
                                                                                className="size-full object-cover"
                                                                            />
                                                                        ) : (
                                                                            <div className="flex size-full items-center justify-center text-slate-500">
                                                                                <Building2 className="size-5" />
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div className="min-w-0 space-y-1">
                                                                        <Link
                                                                            href={`/propiedades/${property.slug}`}
                                                                            className="block font-bold text-white transition-colors hover:text-sky-300"
                                                                        >
                                                                            {property.name}
                                                                        </Link>
                                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                                            <RuvarBadge
                                                                                tone={
                                                                                    property.listing_type ===
                                                                                    "sale"
                                                                                        ? "emerald"
                                                                                        : "sky"
                                                                                }
                                                                            >
                                                                                {
                                                                                    property.listing_type_label
                                                                                }
                                                                            </RuvarBadge>
                                                                            {showDeal && (
                                                                                <RuvarBadge tone="emerald">
                                                                                    Oferta
                                                                                </RuvarBadge>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>

                                                            <td className="px-4 py-4 text-center">
                                                                <span className="inline-flex min-w-10 items-center justify-center border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-xs font-extrabold tabular-nums text-sky-300">
                                                                    {property.quantity ?? 1}
                                                                </span>
                                                            </td>

                                                            <td className="px-4 py-4">
                                                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <BedDouble className="size-3.5 text-sky-400" />
                                                                        {property.bedrooms} hab.
                                                                    </span>
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Bath className="size-3.5 text-sky-400" />
                                                                        {property.bathrooms} baños
                                                                    </span>
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Ruler className="size-3.5 text-sky-400" />
                                                                        {property.area_m2.toLocaleString(
                                                                            "en-US",
                                                                            {
                                                                                maximumFractionDigits: 2,
                                                                            },
                                                                        )}{" "}
                                                                        m²
                                                                    </span>
                                                                </div>
                                                            </td>

                                                            <td className="px-4 py-4">
                                                                {dealPrice ? (
                                                                    <div className="flex flex-col">
                                                                        <span className="text-[11px] line-through tabular-nums text-slate-500">
                                                                            {originalPrice}
                                                                        </span>
                                                                        <span className="font-bold tabular-nums text-emerald-400">
                                                                            {dealPrice}
                                                                        </span>
                                                                    </div>
                                                                ) : (
                                                                    <span className="font-bold tabular-nums text-white">
                                                                        {originalPrice}
                                                                    </span>
                                                                )}
                                                            </td>

                                                            <td className="px-6 py-4 text-right">
                                                                <div className="inline-flex flex-wrap items-center justify-end gap-2">
                                                                    <RuvarButton
                                                                        href={`/propiedades/${property.slug}`}
                                                                        variant="institutional"
                                                                        size="sm"
                                                                    >
                                                                        <span>Ver Detalle</span>
                                                                        <ArrowUpRight className="size-3.5" />
                                                                    </RuvarButton>

                                                                    {rowContact && (
                                                                        <RuvarButton
                                                                            href={rowContact.href}
                                                                            openInNewTab={
                                                                                rowContact.isExternal
                                                                            }
                                                                            variant="primary"
                                                                            size="sm"
                                                                        >
                                                                            <MessageCircle className="size-3.5 text-emerald-700" />
                                                                            <span>
                                                                                Solicitar
                                                                                Información
                                                                            </span>
                                                                        </RuvarButton>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </RuvarSurface>
                            )}
                        </div>
                    </section>

                    {/* Project FAQs Section */}
                    {project.faqs && project.faqs.length > 0 && (
                        <section
                            id="preguntas-frecuentes"
                            className="border-t border-white/10 bg-[#070e1c]/60 py-14 md:py-20"
                        >
                            <div className="mx-auto w-full max-w-4xl space-y-8 px-6 md:px-12">
                                <div className="space-y-2.5 text-center">
                                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                                        <HelpCircle className="size-3.5" />
                                        <span>Información Clave</span>
                                    </div>
                                    <h2 className="text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                                        Preguntas Frecuentes
                                    </h2>
                                    <p className="mx-auto max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                                        Resuelve tus dudas sobre {project.name}, disponibilidad,
                                        financiamiento y características del desarrollo.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {project.faqs.map((faq) => {
                                        const isExpanded = openFaqId === faq.id;
                                        const panelId = `project-faq-panel-${faq.id}`;

                                        return (
                                            <RuvarSurface
                                                key={faq.id}
                                                chamfer="12px"
                                                innerClassName="overflow-hidden"
                                            >
                                                <button
                                                    type="button"
                                                    aria-expanded={isExpanded}
                                                    aria-controls={panelId}
                                                    onClick={() =>
                                                        setOpenFaqId((prev) =>
                                                            prev === faq.id ? null : faq.id,
                                                        )
                                                    }
                                                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.03] sm:px-6"
                                                >
                                                    <span className="text-sm font-semibold text-white sm:text-base">
                                                        {faq.question}
                                                    </span>
                                                    <ChevronDown
                                                        aria-hidden="true"
                                                        className={`size-4 shrink-0 text-sky-400 transition-transform duration-200 ${
                                                            isExpanded ? "rotate-180" : ""
                                                        }`}
                                                    />
                                                </button>

                                                {isExpanded && (
                                                    <div
                                                        id={panelId}
                                                        className="border-t border-white/10 px-5 py-4 sm:px-6"
                                                    >
                                                        <p className="whitespace-pre-line text-xs leading-relaxed text-slate-300 sm:text-sm">
                                                            {faq.answer}
                                                        </p>
                                                    </div>
                                                )}
                                            </RuvarSurface>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                    )}
                </main>

                <PublicFooter />
            </div>

            <PrequalificationSheet
                open={prequalificationOpen}
                onOpenChange={setPrequalificationOpen}
                projectId={project.id}
                targetLabel={project.name}
                targetKind="project"
            />
        </>
    );
}
