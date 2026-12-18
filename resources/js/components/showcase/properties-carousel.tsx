import { Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { RuvarBadge, RuvarIconButton } from "@/components/public";
import type { PropertyItem } from "@/types/real-estate";
import { PropertyCard } from "./property-card";

interface PropertiesCarouselProps {
    properties: PropertyItem[];
    id?: string;
    eyebrow?: string;
    title?: string;
    subtitle?: string;
}

export function PropertiesCarousel({
    properties,
    id = "propiedades-similares",
    eyebrow = "Más Opciones del Portafolio",
    title = "Propiedades Similares",
    subtitle = "Explora otras residencias y oportunidades disponibles seleccionadas dentro de la cartera RUVAR.",
}: PropertiesCarouselProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(properties.length > 1);

    const updateScrollState = useCallback(() => {
        const track = trackRef.current;
        if (!track) {
            return;
        }
        const maxScroll = track.scrollWidth - track.clientWidth;
        setCanScrollPrev(track.scrollLeft > 8);
        setCanScrollNext(track.scrollLeft < maxScroll - 8);
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener("resize", updateScrollState);
        return () => window.removeEventListener("resize", updateScrollState);
    }, [properties.length, updateScrollState]);

    if (properties.length === 0) {
        return null;
    }

    const scrollByStep = (direction: "prev" | "next") => {
        const track = trackRef.current;
        if (!track) {
            return;
        }

        const firstCard = track.firstElementChild as HTMLElement | null;
        const stepWidth = firstCard
            ? firstCard.offsetWidth + 24
            : Math.max(300, track.clientWidth * 0.8);

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        track.scrollBy({
            left: direction === "next" ? stepWidth : -stepWidth,
            behavior: prefersReducedMotion ? "auto" : "smooth",
        });
    };

    return (
        <section
            id={id}
            aria-roledescription="carousel"
            aria-label={title}
            className="border-t border-white/10 bg-[#070e1c] py-16 md:py-20"
        >
            <div className="mx-auto min-w-0 max-w-6xl space-y-8 overflow-x-clip px-6 md:px-12">
                {/* Header + Arrow Controls */}
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl space-y-3">
                        <RuvarBadge tone="sky">
                            <Building2 className="size-3.5" />
                            <span>{eyebrow}</span>
                        </RuvarBadge>

                        <h2 className="text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                            {title}
                        </h2>

                        <p className="text-sm leading-relaxed text-slate-400">{subtitle}</p>
                    </div>

                    {properties.length > 1 && (
                        <div className="flex items-center gap-2 self-start sm:self-end">
                            <RuvarIconButton
                                onClick={() => scrollByStep("prev")}
                                aria-label="Propiedad anterior"
                                className={canScrollPrev ? "" : "pointer-events-none opacity-40"}
                            >
                                <ChevronLeft className="size-5" />
                            </RuvarIconButton>
                            <RuvarIconButton
                                onClick={() => scrollByStep("next")}
                                aria-label="Siguiente propiedad"
                                className={canScrollNext ? "" : "pointer-events-none opacity-40"}
                            >
                                <ChevronRight className="size-5" />
                            </RuvarIconButton>
                        </div>
                    )}
                </div>

                {/* Scroll-Snap Track */}
                <div
                    ref={trackRef}
                    onScroll={updateScrollState}
                    style={{ overscrollBehaviorX: "contain" }}
                    className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {properties.map((item) => (
                        <div
                            key={item.id}
                            className="w-[86%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                        >
                            <PropertyCard property={item} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
