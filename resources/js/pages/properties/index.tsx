import { Head } from "@inertiajs/react";
import { Building2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
    RuvarTabButton,
} from "@/components/public";
import { PropertyCard } from "@/components/showcase/property-card";
import { DEFAULT_OG_IMAGE_PATH, resolvePublicUrl } from "@/lib/whatsapp";
import type {
    PropertyItem,
    PropertyListingType,
    PropertyProjectSummary,
    PropertyType,
} from "@/types/real-estate";

interface PublicPropertiesIndexProps {
    properties: PropertyItem[];
    projects: PropertyProjectSummary[];
    catalogType?: PropertyType;
    filters: {
        search: string;
        listing_type: string;
        currency: string;
        project_id: string;
    };
}

type FilterTab = "all" | PropertyListingType;

export default function PublicPropertiesIndex({
    properties,
    projects,
    catalogType = "property",
    filters,
}: PublicPropertiesIndexProps) {
    const isLocal = catalogType === "local";
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [activeType, setActiveType] = useState<FilterTab>(
        filters.listing_type === "sale" || filters.listing_type === "rent"
            ? filters.listing_type
            : "all",
    );
    const [selectedCurrency, setSelectedCurrency] = useState(filters.currency || "all");
    const [selectedProject, setSelectedProject] = useState(filters.project_id || "all");

    const counts = useMemo(() => {
        let sale = 0;
        let rent = 0;
        for (const prop of properties) {
            if (prop.listing_type === "sale") {
                sale++;
            } else {
                rent++;
            }
        }
        return { all: properties.length, sale, rent };
    }, [properties]);

    const filteredProperties = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return properties.filter((property) => {
            const matchesQuery =
                q === "" ||
                property.name.toLowerCase().includes(q) ||
                (property.address?.toLowerCase().includes(q) ?? false) ||
                (property.description?.toLowerCase().includes(q) ?? false) ||
                (property.project?.name.toLowerCase().includes(q) ?? false) ||
                (property.project?.location.toLowerCase().includes(q) ?? false) ||
                property.amenities.some((amenity) => amenity.label.toLowerCase().includes(q));

            const matchesType = activeType === "all" || property.listing_type === activeType;

            const matchesCurrency =
                selectedCurrency === "all" || property.currency === selectedCurrency;

            const matchesProject =
                selectedProject === "all" ||
                (selectedProject === "none"
                    ? property.project_id === null
                    : String(property.project_id) === selectedProject);

            return matchesQuery && matchesType && matchesCurrency && matchesProject;
        });
    }, [properties, searchQuery, activeType, selectedCurrency, selectedProject]);

    const hasActiveFilters =
        searchQuery.trim() !== "" ||
        activeType !== "all" ||
        selectedCurrency !== "all" ||
        selectedProject !== "all";

    const resetFilters = () => {
        setSearchQuery("");
        setActiveType("all");
        setSelectedCurrency("all");
        setSelectedProject("all");
    };

    return (
        <>
            <Head
                title={
                    isLocal
                        ? "Catálogo de Locales Comerciales - Ruvar Bienes Raíces"
                        : "Catálogo de Propiedades - Ruvar Bienes Raíces"
                }
            >
                <meta
                    head-key="description"
                    name="description"
                    content={
                        isLocal
                            ? "Explora todos los locales comerciales en venta y alquiler de RUVAR Bienes Raíces."
                            : "Explora todas las propiedades en venta y alquiler de RUVAR Bienes Raíces."
                    }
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
                    {/* Catalog Header */}
                    <section className="border-b border-white/10 bg-[#070e1c] py-14 md:py-18">
                        <div className="mx-auto max-w-7xl space-y-6 px-6 md:px-12">
                            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                                <div className="max-w-2xl space-y-3">
                                    <RuvarBadge tone="sky">
                                        <Building2 className="size-3.5" />
                                        <span>Portafolio Completo</span>
                                    </RuvarBadge>

                                    <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        {isLocal
                                            ? "Locales Comerciales"
                                            : "Propiedades Disponibles"}
                                    </h1>

                                    <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                                        {isLocal
                                            ? "Espacios comerciales estratégicos, oficinas y locales listos para impulsar tu negocio o inversión."
                                            : "Residencias exclusivas, apartamentos contemporáneos e inversiones inmobiliarias listas para habitar o rentabilizar."}
                                    </p>
                                </div>

                                <RuvarBadge tone="emerald">
                                    <Building2 className="size-3.5" />
                                    <span>
                                        {filteredProperties.length}{" "}
                                        {isLocal
                                            ? filteredProperties.length === 1
                                                ? "Local Encontrado"
                                                : "Locales Encontrados"
                                            : filteredProperties.length === 1
                                              ? "Propiedad Encontrada"
                                              : "Propiedades Encontradas"}
                                    </span>
                                </RuvarBadge>
                            </div>

                            {/* Filters Toolbar */}
                            <RuvarSurface chamfer="14px" innerClassName="space-y-4 p-4 sm:p-5">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    {/* Search */}
                                    <div className="relative flex-1">
                                        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="search"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder={
                                                isLocal
                                                    ? "Buscar local por nombre, proyecto, ubicación o amenidad..."
                                                    : "Buscar propiedad por nombre, proyecto, ubicación o amenidad..."
                                            }
                                            className="h-11 w-full border border-white/10 bg-[#060b16] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-hidden"
                                        />
                                    </div>

                                    {/* Operation Tabs */}
                                    <div
                                        role="tablist"
                                        aria-label="Filtrar propiedades por operación"
                                        className="inline-flex w-fit flex-wrap items-center gap-1 border border-white/10 bg-[#060b16] p-1"
                                    >
                                        {[
                                            {
                                                value: "all" as const,
                                                label: "Todas",
                                                count: counts.all,
                                            },
                                            {
                                                value: "sale" as const,
                                                label: "En Venta",
                                                count: counts.sale,
                                            },
                                            {
                                                value: "rent" as const,
                                                label: "En Alquiler",
                                                count: counts.rent,
                                            },
                                        ].map((tab) => {
                                            const isSelected = activeType === tab.value;

                                            return (
                                                <RuvarTabButton
                                                    key={tab.value}
                                                    selected={isSelected}
                                                    onClick={() => setActiveType(tab.value)}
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
                                </div>

                                <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                                    <div className="flex items-center gap-2">
                                        <label
                                            htmlFor="filter-currency"
                                            className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                        >
                                            Moneda:
                                        </label>
                                        <select
                                            id="filter-currency"
                                            value={selectedCurrency}
                                            onChange={(e) => setSelectedCurrency(e.target.value)}
                                            className="h-9 border border-white/15 bg-[#060b16] px-3 text-xs font-semibold text-slate-200 focus:border-sky-400/60 focus:outline-hidden"
                                        >
                                            <option value="all">Todas</option>
                                            <option value="USD">Dólares ($)</option>
                                            <option value="HNL">Lempiras (L)</option>
                                        </select>
                                    </div>

                                    {projects.length > 0 && (
                                        <div className="flex items-center gap-2">
                                            <label
                                                htmlFor="filter-project"
                                                className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                            >
                                                Proyecto:
                                            </label>
                                            <select
                                                id="filter-project"
                                                value={selectedProject}
                                                onChange={(e) => setSelectedProject(e.target.value)}
                                                className="h-9 border border-white/15 bg-[#060b16] px-3 text-xs font-semibold text-slate-200 focus:border-sky-400/60 focus:outline-hidden"
                                            >
                                                <option value="all">Todos los proyectos</option>
                                                {projects.map((proj) => (
                                                    <option key={proj.id} value={String(proj.id)}>
                                                        {proj.name}
                                                    </option>
                                                ))}
                                                <option value="none">
                                                    {isLocal
                                                        ? "Locales independientes"
                                                        : "Propiedades independientes"}
                                                </option>
                                            </select>
                                        </div>
                                    )}

                                    {hasActiveFilters && (
                                        <button
                                            type="button"
                                            onClick={resetFilters}
                                            className="ml-auto text-xs font-bold uppercase tracking-wider text-sky-400 transition-colors hover:text-sky-300"
                                        >
                                            Limpiar filtros
                                        </button>
                                    )}
                                </div>
                            </RuvarSurface>
                        </div>
                    </section>

                    {/* Properties Grid */}
                    <section className="py-14 md:py-20">
                        <div className="mx-auto max-w-7xl px-6 md:px-12">
                            {filteredProperties.length === 0 ? (
                                <RuvarSurface
                                    chamfer="16px"
                                    innerClassName="flex flex-col items-center justify-center p-14 text-center"
                                >
                                    <Building2 className="size-10 text-slate-500" />
                                    <h2 className="mt-4 text-lg font-bold text-white">
                                        {isLocal
                                            ? "No hay locales que coincidan con tu búsqueda"
                                            : "No hay propiedades que coincidan con tu búsqueda"}
                                    </h2>
                                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                                        Ajusta los filtros aplicados o restablece la búsqueda para
                                        explorar todo el catálogo disponible.
                                    </p>
                                    {hasActiveFilters && (
                                        <div className="mt-5">
                                            <RuvarButton
                                                variant="outline"
                                                size="sm"
                                                onClick={resetFilters}
                                            >
                                                Restablecer filtros
                                            </RuvarButton>
                                        </div>
                                    )}
                                </RuvarSurface>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredProperties.map((property) => (
                                        <PropertyCard key={property.id} property={property} />
                                    ))}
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
