import { Head, router, usePage } from "@inertiajs/react";
import {
    ArrowUpRight,
    Building2,
    FolderKanban,
    MessageCircle,
    Search,
    Sparkles,
    X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PropertySearchBar } from "@/components/landing/property-search-bar";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
    RuvarTabButton,
} from "@/components/public";
import { ProjectCard } from "@/components/showcase/project-card";
import { PropertyCard } from "@/components/showcase/property-card";
import {
    buildSearchQueryParams,
    buildSearchWhatsAppMessage,
    formatBudgetValue,
    getSearchListingTypeLabel,
    getSearchTypeLabel,
    hasActiveSearchFilters,
    type PublicSearchCounts,
    type PublicSearchFilters,
    type SearchScope,
} from "@/lib/search";
import { buildWhatsAppHref, DEFAULT_OG_IMAGE_PATH, resolvePublicUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import type { ProjectItem, PropertyItem } from "@/types/real-estate";

interface SearchPageProps {
    properties: PropertyItem[];
    projects: ProjectItem[];
    relatedProperties: PropertyItem[];
    relatedProjects: ProjectItem[];
    counts: PublicSearchCounts;
    filters: PublicSearchFilters;
    locationSuggestions: string[];
}

interface ActiveFilterChip {
    key: string;
    label: string;
    onRemove: () => void;
}

export default function SearchIndex({
    properties,
    projects,
    relatedProperties,
    relatedProjects,
    counts,
    filters,
    locationSuggestions,
}: SearchPageProps) {
    const { props } = usePage<{ siteSettings?: SiteSettings }>();
    const siteSettings = props.siteSettings;
    const [activeScope, setActiveScope] = useState<SearchScope>(filters.scope);

    useEffect(() => {
        setActiveScope(filters.scope);
    }, [filters.scope]);

    const applyFilters = (nextFilters: PublicSearchFilters) => {
        const params = buildSearchQueryParams(nextFilters);
        router.get("/search", params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetAllFilters = () => {
        router.get(
            "/search",
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleScopeChange = (nextScope: SearchScope) => {
        setActiveScope(nextScope);

        if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            if (nextScope === "all") {
                url.searchParams.delete("scope");
            } else {
                url.searchParams.set("scope", nextScope);
            }
            window.history.replaceState(window.history.state, "", url.toString());
        }
    };

    const activeChips = useMemo<ActiveFilterChip[]>(() => {
        const chips: ActiveFilterChip[] = [];

        if (filters.q.trim() !== "") {
            chips.push({
                key: "q",
                label: `Ubicación: ${filters.q}`,
                onRemove: () => applyFilters({ ...filters, q: "" }),
            });
        }

        if (filters.type !== "all") {
            chips.push({
                key: "type",
                label: `Tipo: ${getSearchTypeLabel(filters.type)}`,
                onRemove: () => applyFilters({ ...filters, type: "all" }),
            });
        }

        if (filters.listing_type !== "all") {
            chips.push({
                key: "listing_type",
                label: `Operación: ${getSearchListingTypeLabel(filters.listing_type)}`,
                onRemove: () => applyFilters({ ...filters, listing_type: "all" }),
            });
        }

        if (filters.currency !== "all") {
            chips.push({
                key: "currency",
                label: `Moneda: ${filters.currency}`,
                onRemove: () => applyFilters({ ...filters, currency: "all" }),
            });
        }

        if (filters.min_price !== null) {
            chips.push({
                key: "min_price",
                label: `Desde: ${formatBudgetValue(filters.min_price, filters.currency)}`,
                onRemove: () => applyFilters({ ...filters, min_price: null }),
            });
        }

        if (filters.max_price !== null) {
            chips.push({
                key: "max_price",
                label: `Hasta: ${formatBudgetValue(filters.max_price, filters.currency)}`,
                onRemove: () => applyFilters({ ...filters, max_price: null }),
            });
        }

        if (filters.exclusive) {
            chips.push({
                key: "exclusive",
                label: "Obra Nueva / Proyecto Exclusivo",
                onRemove: () => applyFilters({ ...filters, exclusive: false }),
            });
        }

        if (filters.bedrooms !== null) {
            chips.push({
                key: "bedrooms",
                label: `${filters.bedrooms}+ Habitaciones`,
                onRemove: () => applyFilters({ ...filters, bedrooms: null }),
            });
        }

        return chips;
    }, [filters]);

    const hasFilters = hasActiveSearchFilters(filters);
    const hasExactResults = counts.total > 0;
    const hasRelatedFallback = relatedProjects.length > 0 || relatedProperties.length > 0;
    const prioritizeProjects = filters.exclusive || filters.type === "project";

    const showProjectsSection =
        (activeScope === "all" || activeScope === "projects") && projects.length > 0;
    const showPropertiesSection =
        (activeScope === "all" || activeScope === "properties") && properties.length > 0;

    const visibleCount =
        activeScope === "properties"
            ? counts.properties
            : activeScope === "projects"
              ? counts.projects
              : counts.total;

    const advisorWhatsApp = buildWhatsAppHref(siteSettings, buildSearchWhatsAppMessage(filters));

    const pageTitle =
        filters.q.trim() !== ""
            ? `Resultados para "${filters.q}" — RUVAR Bienes Raíces`
            : "Buscar Propiedades y Proyectos — RUVAR Bienes Raíces";

    const projectsBlock = showProjectsSection ? (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <RuvarBadge tone="sky">
                        <FolderKanban className="size-3.5" />
                        <span>Proyectos</span>
                    </RuvarBadge>
                    <h2 className="text-xl font-bold uppercase tracking-tight text-white sm:text-2xl">
                        Proyectos Exclusivos Relacionados
                    </h2>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {projects.length} {projects.length === 1 ? "proyecto" : "proyectos"}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
        </div>
    ) : null;

    const propertiesBlock = showPropertiesSection ? (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <RuvarBadge tone="emerald">
                        <Building2 className="size-3.5" />
                        <span>Propiedades</span>
                    </RuvarBadge>
                    <h2 className="text-xl font-bold uppercase tracking-tight text-white sm:text-2xl">
                        {filters.exclusive
                            ? "Propiedades en Proyectos Exclusivos"
                            : "Propiedades Relacionadas"}
                    </h2>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {properties.length} {properties.length === 1 ? "propiedad" : "propiedades"}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                ))}
            </div>
        </div>
    ) : null;

    return (
        <>
            <Head title={pageTitle}>
                <meta
                    head-key="description"
                    name="description"
                    content="Explora propiedades en venta, alquiler y proyectos inmobiliarios exclusivos filtrados a tu medida en RUVAR Bienes Raíces."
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
                    {/* Search Header & Controls */}
                    <section className="border-b border-white/10 bg-[#070e1c] py-12 md:py-16">
                        <div className="mx-auto max-w-7xl space-y-6 px-6 md:px-12">
                            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                                <div className="max-w-2xl space-y-3">
                                    <RuvarBadge tone="sky">
                                        <Search className="size-3.5" />
                                        <span>Buscador Inmobiliario</span>
                                    </RuvarBadge>

                                    <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        {filters.q.trim() !== ""
                                            ? `Resultados para "${filters.q}"`
                                            : "Búsqueda de Propiedades y Proyectos"}
                                    </h1>

                                    <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                                        Encuentra las residencias y desarrollos exclusivos más
                                        afines a tu ubicación, presupuesto y estilo de vida.
                                    </p>
                                </div>

                                <RuvarBadge tone={counts.total > 0 ? "emerald" : "neutral"}>
                                    <Sparkles className="size-3.5" />
                                    <span>
                                        {counts.total}{" "}
                                        {counts.total === 1
                                            ? "Resultado Encontrado"
                                            : "Resultados Encontrados"}
                                    </span>
                                </RuvarBadge>
                            </div>

                            {/* Interactive Search & Filter Form */}
                            <PropertySearchBar
                                variant="page"
                                initialFilters={{ ...filters, scope: activeScope }}
                                locationSuggestions={locationSuggestions}
                            />

                            {/* Active Filter Chips */}
                            {activeChips.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        Filtros activos:
                                    </span>

                                    {activeChips.map((chip) => (
                                        <button
                                            key={chip.key}
                                            type="button"
                                            onClick={chip.onRemove}
                                            className="inline-flex cursor-pointer items-center gap-1.5 border border-sky-400/35 bg-sky-950/60 px-3 py-1 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-900/70 hover:text-white"
                                        >
                                            <span>{chip.label}</span>
                                            <X className="size-3.5" />
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={resetAllFilters}
                                        className="ml-auto cursor-pointer text-xs font-bold uppercase tracking-wider text-sky-400 transition-colors hover:text-sky-300"
                                    >
                                        Limpiar todo
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Results Body */}
                    <section className="py-12 md:py-16">
                        <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-12">
                            {/* Scope Tabs */}
                            {hasExactResults && (
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div
                                        role="tablist"
                                        aria-label="Filtrar resultados por categoría"
                                        className="inline-flex w-fit flex-wrap items-center gap-1 border border-white/10 bg-[#070e1c] p-1"
                                    >
                                        {(
                                            [
                                                {
                                                    value: "all" as const,
                                                    label: "Todos",
                                                    count: counts.total,
                                                },
                                                {
                                                    value: "properties" as const,
                                                    label: "Propiedades",
                                                    count: counts.properties,
                                                },
                                                {
                                                    value: "projects" as const,
                                                    label: "Proyectos",
                                                    count: counts.projects,
                                                },
                                            ] as const
                                        ).map((tab) => {
                                            const isSelected = activeScope === tab.value;

                                            return (
                                                <RuvarTabButton
                                                    key={tab.value}
                                                    selected={isSelected}
                                                    onClick={() => handleScopeChange(tab.value)}
                                                >
                                                    <span>{tab.label}</span>
                                                    <span
                                                        className={`px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                                                            isSelected
                                                                ? "bg-[#060b16]/10 text-[#060b16]"
                                                                : "bg-white/10 text-slate-400"
                                                        }`}
                                                    >
                                                        {tab.count}
                                                    </span>
                                                </RuvarTabButton>
                                            );
                                        })}
                                    </div>

                                    <p
                                        aria-live="polite"
                                        className="text-xs font-semibold uppercase tracking-wider text-slate-400"
                                    >
                                        Mostrando {visibleCount}{" "}
                                        {visibleCount === 1 ? "coincidencia" : "coincidencias"}
                                    </p>
                                </div>
                            )}

                            {/* Exact Results */}
                            {hasExactResults && visibleCount > 0 ? (
                                <div className="space-y-14">
                                    {prioritizeProjects ? (
                                        <>
                                            {projectsBlock}
                                            {propertiesBlock}
                                        </>
                                    ) : (
                                        <>
                                            {propertiesBlock}
                                            {projectsBlock}
                                        </>
                                    )}
                                </div>
                            ) : hasExactResults && visibleCount === 0 ? (
                                <RuvarSurface
                                    chamfer="16px"
                                    innerClassName="flex flex-col items-center justify-center p-12 text-center"
                                >
                                    <Search className="size-10 text-slate-500" />
                                    <h2 className="mt-4 text-lg font-bold text-white">
                                        {activeScope === "projects"
                                            ? "No hay proyectos en esta búsqueda"
                                            : "No hay propiedades en esta búsqueda"}
                                    </h2>
                                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                                        Existen otras coincidencias disponibles en el portafolio.
                                        Cambia a la pestaña &ldquo;Todos&rdquo; para explorarlas.
                                    </p>
                                    <div className="mt-5">
                                        <RuvarButton
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleScopeChange("all")}
                                        >
                                            Ver todos los resultados ({counts.total})
                                        </RuvarButton>
                                    </div>
                                </RuvarSurface>
                            ) : (
                                /* Zero Exact Results + Related Suggestions */
                                <div className="space-y-14">
                                    <RuvarSurface
                                        chamfer="16px"
                                        innerClassName="flex flex-col items-center justify-center p-12 text-center sm:p-14"
                                    >
                                        <Search className="size-10 text-slate-500" />
                                        <h2 className="mt-4 text-xl font-bold uppercase tracking-tight text-white">
                                            No encontramos coincidencias exactas
                                        </h2>
                                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
                                            Prueba ampliando el presupuesto, cambiando la zona o
                                            restableciendo los filtros. Nuestro equipo también puede
                                            buscar opciones fuera de catálogo según tus requisitos.
                                        </p>

                                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                                            {hasFilters && (
                                                <RuvarButton
                                                    variant="outline"
                                                    size="md"
                                                    onClick={resetAllFilters}
                                                >
                                                    Restablecer filtros
                                                </RuvarButton>
                                            )}

                                            {advisorWhatsApp && (
                                                <RuvarButton
                                                    href={advisorWhatsApp.href}
                                                    openInNewTab={advisorWhatsApp.isExternal}
                                                    variant="primary"
                                                    size="md"
                                                >
                                                    <MessageCircle className="size-4 text-emerald-700" />
                                                    <span>Consultar con un Asesor</span>
                                                    <ArrowUpRight className="size-4" />
                                                </RuvarButton>
                                            )}
                                        </div>
                                    </RuvarSurface>

                                    {hasRelatedFallback && (
                                        <div className="space-y-10">
                                            <div className="space-y-2">
                                                <RuvarBadge tone="sky">
                                                    <Sparkles className="size-3.5" />
                                                    <span>Sugerencias Cercanas</span>
                                                </RuvarBadge>
                                                <h2 className="text-2xl font-bold uppercase tracking-tight text-white">
                                                    También te podría interesar
                                                </h2>
                                            </div>

                                            {relatedProjects.length > 0 && (
                                                <div className="space-y-5">
                                                    <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-400">
                                                        Proyectos Destacados
                                                    </h3>
                                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                                        {relatedProjects.map((project) => (
                                                            <ProjectCard
                                                                key={project.id}
                                                                project={project}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {relatedProperties.length > 0 && (
                                                <div className="space-y-5">
                                                    <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-400">
                                                        Propiedades Sugeridas
                                                    </h3>
                                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                                        {relatedProperties.map((property) => (
                                                            <PropertyCard
                                                                key={property.id}
                                                                property={property}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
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
