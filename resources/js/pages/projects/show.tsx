import { Head, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    FolderKanban,
    MapPin,
    MessageCircle,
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
import { PropertiesShowcase } from "@/components/showcase/properties-showcase";
import { buildProjectSharePayload } from "@/lib/share";
import { buildWhatsAppHref, resolvePrimaryOgImage, resolvePublicUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import type { ProjectItem, PropertyItem } from "@/types/real-estate";

interface ProjectShowProps {
    project: ProjectItem;
    properties: PropertyItem[];
}

export default function ProjectShow({ project, properties }: ProjectShowProps) {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(
        project.cover_image_url ?? project.images[0]?.url ?? null,
    );

    useEffect(() => {
        setActiveImageUrl(project.cover_image_url ?? project.images[0]?.url ?? null);
    }, [project]);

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
                className="ruvar-public-site dark flex min-h-screen flex-col bg-[#060b16] text-slate-100 antialiased selection:bg-sky-400/25 selection:text-white"
            >
                <PublicNavbar variant="solid" />

                <main className="flex-1">
                    <div className="mx-auto w-full max-w-6xl space-y-10 px-6 py-10 md:px-12 md:py-14">
                        {/* Top Navigation + Title */}
                        <div className="space-y-5">
                            <RuvarButton href="/proyectos" variant="subtle" size="sm">
                                <ArrowLeft className="size-3.5" />
                                <span>Volver a Proyectos</span>
                            </RuvarButton>

                            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                                <div className="space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <RuvarBadge tone="sky">
                                            <FolderKanban className="size-3.5" />
                                            <span>Proyecto Inmobiliario</span>
                                        </RuvarBadge>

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

                                    <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        {project.name}
                                    </h1>

                                    {project.location && (
                                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            <MapPin className="size-4 text-sky-400" />
                                            <span>{project.location}</span>
                                        </p>
                                    )}
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-3">
                                    <ShareDropdown
                                        payload={sharePayload}
                                        entityLabel={project.name}
                                        variant="button"
                                        size="lg"
                                        label="Compartir"
                                    />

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
                        {project.images.length > 0 ? (
                            <div className="space-y-3">
                                <RuvarSurface chamfer="18px" innerClassName="overflow-hidden">
                                    <div className="relative aspect-[16/9] w-full bg-[#070e1c]">
                                        <img
                                            src={activeImageUrl || project.images[0].url}
                                            alt={project.name}
                                            fetchPriority="high"
                                            className="size-full object-cover"
                                        />
                                    </div>
                                </RuvarSurface>

                                {project.images.length > 1 && (
                                    <div className="flex gap-3 overflow-x-auto pb-1">
                                        {project.images.map((image) => {
                                            const isSelected =
                                                (activeImageUrl || project.images[0].url) ===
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
                                                        isSelected
                                                            ? "bg-sky-400"
                                                            : "bg-white/15 opacity-65 hover:opacity-100"
                                                    }`}
                                                >
                                                    <span className="ruvar-chamfer-inner block size-20 overflow-hidden bg-[#070e1c] sm:h-20 sm:w-28">
                                                        <img
                                                            src={image.url}
                                                            alt={
                                                                image.original_name || project.name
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
                                innerClassName="flex h-72 flex-col items-center justify-center text-slate-500"
                            >
                                <FolderKanban className="size-10" />
                                <span className="mt-2 text-xs">Sin imágenes registradas</span>
                            </RuvarSurface>
                        )}

                        {/* Description & Amenities */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <div className="lg:col-span-2">
                                <RuvarSurface chamfer="16px" innerClassName="space-y-4 p-6 sm:p-8">
                                    <h2 className="text-xs font-bold uppercase tracking-widest text-sky-300">
                                        Visión del Proyecto
                                    </h2>
                                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-base">
                                        {metaDescription}
                                    </p>
                                </RuvarSurface>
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

                    {/* Project Properties Reusing PropertiesShowcase & PropertyCard */}
                    <PropertiesShowcase
                        id="propiedades-proyecto"
                        properties={properties}
                        eyebrow="Unidades en este Desarrollo"
                        title={`Propiedades en ${project.name}`}
                        subtitle="Explora cada residencia o unidad disponible dentro de este proyecto y conoce sus especificaciones detalladas."
                    />
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
