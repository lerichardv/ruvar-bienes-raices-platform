import { ArrowRight, Building2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { RuvarBadge, RuvarButton, RuvarSurface, RuvarTabButton } from "@/components/public";
import { useShowcaseReveal } from "@/hooks/use-showcase-reveal";
import type { PropertyItem, PropertyListingType } from "@/types/real-estate";
import { PropertyCard } from "./property-card";

interface PropertiesShowcaseProps {
    properties: PropertyItem[];
    id?: string;
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    showFilters?: boolean;
    viewAllHref?: string;
    viewAllLabel?: string;
}

type FilterTab = "all" | PropertyListingType;

export function PropertiesShowcase({
    properties,
    id = "propiedades",
    eyebrow = "Portafolio Seleccionado",
    title = "Propiedades Disponibles",
    subtitle = "Residencias exclusivas, apartamentos contemporáneos e inversiones inmobiliarias listas para habitar o rentabilizar.",
    showFilters = true,
    viewAllHref,
    viewAllLabel = "Ver Todas las Propiedades",
}: PropertiesShowcaseProps) {
    const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
    const sectionRef = useRef<HTMLElement | null>(null);
    useShowcaseReveal(sectionRef, activeFilter);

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
        if (activeFilter === "all") {
            return properties;
        }
        return properties.filter((property) => property.listing_type === activeFilter);
    }, [properties, activeFilter]);

    return (
        <section
            ref={sectionRef}
            id={id}
            className="scroll-mt-20 border-t border-white/5 bg-[#060b16] py-20 md:py-24"
        >
            <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-12">
                {/* Section Header */}
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div data-reveal-header className="max-w-2xl space-y-3">
                        <RuvarBadge tone="sky">
                            <Building2 className="size-3.5" />
                            <span>{eyebrow}</span>
                        </RuvarBadge>

                        <h2 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                            {title}
                        </h2>

                        <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                            {subtitle}
                        </p>
                    </div>

                    {showFilters && properties.length > 0 && (
                        <div data-reveal-header>
                            <RuvarSurface chamfer="10px" innerClassName="p-1.5">
                            <div
                                role="tablist"
                                aria-label="Filtrar propiedades por operación"
                                className="inline-flex items-center gap-1"
                            >
                                {[
                                    { value: "all" as const, label: "Todas", count: counts.all },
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
                                    const isSelected = activeFilter === tab.value;

                                    return (
                                        <RuvarTabButton
                                            key={tab.value}
                                            selected={isSelected}
                                            onClick={() => setActiveFilter(tab.value)}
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
                        </RuvarSurface>
                        </div>
                    )}
                </div>

                {/* Grid */}
                {filteredProperties.length === 0 ? (
                    <RuvarSurface
                        chamfer="14px"
                        innerClassName="flex flex-col items-center justify-center p-12 text-center"
                    >
                        <Building2 className="size-10 text-slate-500" />
                        <h3 className="mt-3 text-base font-bold text-white">
                            No hay propiedades disponibles en esta categoría
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                            Explora otra categoría o vuelve pronto para descubrir nuevas
                            propiedades.
                        </p>
                    </RuvarSurface>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredProperties.map((property) => (
                            <div key={property.id} data-reveal-card>
                                <PropertyCard property={property} />
                            </div>
                        ))}
                    </div>
                )}

                {viewAllHref && properties.length > 0 && (
                    <div className="flex justify-center pt-2">
                        <RuvarButton href={viewAllHref} variant="outline" size="lg">
                            <span>{viewAllLabel}</span>
                            <ArrowRight className="size-4" />
                        </RuvarButton>
                    </div>
                )}
            </div>
        </section>
    );
}
