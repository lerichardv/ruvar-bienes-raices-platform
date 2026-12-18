import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    MessageCircle,
    Sparkles,
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { RuvarBadge, RuvarButton, RuvarIconButton } from "@/components/public";
import { getGsap } from "@/lib/gsap";
import type { SlideItem, SliderItem } from "@/types/real-estate";

interface HeroSliderProps {
    slider: SliderItem | null;
    searchSlot?: ReactNode;
}

function SlideActionButton({ slide, compact = false }: { slide: SlideItem; compact?: boolean }) {
    const label = slide.button_label?.trim() ?? "";
    const action = slide.button_action?.trim() ?? "";

    if (!label || !action) {
        return null;
    }

    const handleAnchorClick = (e: React.MouseEvent<Element>) => {
        if (!action.startsWith("#")) {
            return;
        }
        const target = document.querySelector(action);
        if (target) {
            e.preventDefault();
            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
            ).matches;
            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start",
            });
        }
    };

    const isWhatsApp = slide.button_action_type === "whatsapp";

    return (
        <RuvarButton
            href={action}
            variant="primary"
            size={compact ? "md" : "lg"}
            openInNewTab={slide.open_in_new_tab || isWhatsApp}
            onClick={action.startsWith("#") ? handleAnchorClick : undefined}
        >
            {isWhatsApp && <MessageCircle className="size-4 text-emerald-700" />}
            <span>{label}</span>
            {isWhatsApp ? (
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            ) : (
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            )}
        </RuvarButton>
    );
}

export function HeroSlider({ slider, searchSlot }: HeroSliderProps) {
    const slides = useMemo(
        () => (slider?.is_active ? slider.slides.filter((s) => s.is_active) : []),
        [slider],
    );

    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [introComplete, setIntroComplete] = useState(false);
    const [announcement, setAnnouncement] = useState("");
    const hasInteractedRef = useRef(false);
    const sectionRef = useRef<HTMLElement | null>(null);
    const introRef = useRef<HTMLDivElement | null>(null);
    const hasCompletedIntroRef = useRef(false);

    const intervalMs = Math.max(2000, slider?.autoplay_interval_ms || 6000);
    const isAutoplayActive = Boolean(slider?.autoplay && slides.length > 1 && introComplete);
    const firstSlideImage = slides[0]?.image_url || "/images/bg-hero.webp";
    const firstSlideTitle = slides[0]?.title || "RUVAR Bienes Raíces";

    useEffect(() => {
        if (activeIndex >= slides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, slides.length]);

    const goToSlide = useCallback(
        (nextIndex: number, announce = true) => {
            if (slides.length === 0) {
                return;
            }
            const normalized = ((nextIndex % slides.length) + slides.length) % slides.length;
            setActiveIndex(normalized);
            if (announce) {
                hasInteractedRef.current = true;
                setAnnouncement(`Diapositiva ${normalized + 1} de ${slides.length}`);
            }
        },
        [slides.length],
    );

    const handleNext = useCallback(() => {
        goToSlide(activeIndex + 1, true);
    }, [activeIndex, goToSlide]);

    const handlePrevious = useCallback(() => {
        goToSlide(activeIndex - 1, true);
    }, [activeIndex, goToSlide]);

    useEffect(() => {
        if (!slider?.autoplay || slides.length <= 1 || isPaused || !introComplete) {
            return;
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reducedMotion) {
            return;
        }

        const intervalMs = Math.max(2000, slider.autoplay_interval_ms || 6000);
        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        }, intervalMs);

        return () => window.clearInterval(timer);
    }, [slider?.autoplay, intervalMs, slides.length, isPaused, introComplete]);

    useLayoutEffect(() => {
        if (introComplete) {
            delete document.documentElement.dataset.heroIntroActive;
            return;
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reducedMotion) {
            document.documentElement.dataset.heroIntroActive = "true";
        }

        return () => {
            delete document.documentElement.dataset.heroIntroActive;
        };
    }, [introComplete]);

    useEffect(() => {
        const root = sectionRef.current;
        if (!root) {
            return;
        }

        const revealNavbar = () => {
            delete document.documentElement.dataset.heroIntroActive;
            document
                .querySelector<HTMLElement>("[data-public-navbar]")
                ?.classList.remove("ruvar-navbar-intro-hidden");
            window.dispatchEvent(new Event("ruvar:hero-intro-revealed"));
        };

        const finishIntro = () => {
            revealNavbar();
            hasCompletedIntroRef.current = true;
            setIntroComplete(true);
        };

        const { gsap } = getGsap();
        const mm = gsap.matchMedia();
        let fallbackTimer: number | undefined;

        mm.add("(prefers-reduced-motion: reduce)", () => {
            finishIntro();
        });

        mm.add("(prefers-reduced-motion: no-preference)", () => {
            const activeSlide = root.querySelector<HTMLElement>('[data-slide-active="true"]') ?? root;
            const badge = activeSlide.querySelector("[data-hero-badge]");
            const words = activeSlide.querySelectorAll("[data-hero-word]");
            const desc = activeSlide.querySelector("[data-hero-desc]");
            const cta = activeSlide.querySelector("[data-hero-cta]");
            const search = root.querySelector("[data-hero-search]");
            const controls = root.querySelectorAll("[data-hero-controls]");
            const navbar = document.querySelector<HTMLElement>("[data-public-navbar]");

            const tl = gsap.timeline({
                defaults: { ease: "expo.out" },
                onComplete: finishIntro,
            });
            let contentStart = 0;

            if (introRef.current) {
                const introEl = introRef.current;
                const introBackdrop = introEl.querySelector("[data-intro-backdrop]");
                const introFrame = introEl.querySelector("[data-intro-frame]");
                const slideStage = root.querySelector<HTMLElement>("[data-hero-slide-stage]") ?? root;
                const rect = slideStage.getBoundingClientRect();
                const isMobileViewport = window.innerWidth < 768;
                const targetWidth = isMobileViewport
                    ? window.innerWidth
                    : rect.width > 0
                      ? rect.width
                      : window.innerWidth;
                const targetHeight = isMobileViewport
                    ? window.innerHeight
                    : rect.height > 0
                      ? rect.height
                      : window.innerHeight;
                const initialHeight = isMobileViewport
                    ? Math.min(targetHeight, Math.round(targetWidth * 0.625))
                    : targetHeight;

                if (introFrame && introBackdrop) {
                    gsap.set(introFrame, {
                        width: targetWidth,
                        height: initialHeight,
                        scale: 0.78,
                        opacity: 0,
                        filter: "blur(14px)",
                    });

                    // 1. Appear on fixed blur backdrop
                    tl.to(
                        introFrame,
                        {
                            scale: 0.84,
                            opacity: 1,
                            filter: "blur(0px)",
                            duration: 0.5,
                            ease: "power3.out",
                        },
                        0,
                    );

                    // 2. Scale up to match the exact slide size & clear blur backdrop
                    tl.to(
                        introFrame,
                        {
                            scale: 1,
                            height: targetHeight,
                            duration: 0.75,
                            ease: "expo.inOut",
                        },
                        0.45,
                    );

                    tl.to(
                        introBackdrop,
                        {
                            opacity: 0,
                            duration: 0.55,
                            ease: "power2.out",
                        },
                        0.55,
                    );

                    tl.to(
                        introEl,
                        {
                            opacity: 0,
                            duration: 0.25,
                            ease: "power2.out",
                        },
                        1.1,
                    );

                    tl.call(
                        () => {
                            revealNavbar();
                        },
                        undefined,
                        0.98,
                    );

                    contentStart = 0.98;
                } else {
                    finishIntro();
                }
            } else {
                finishIntro();
            }

            if (badge) {
                tl.fromTo(
                    badge,
                    { y: 14, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.55, clearProps: "transform" },
                    contentStart,
                );
            }

            if (words.length > 0) {
                tl.fromTo(
                    words,
                    { yPercent: 112, opacity: 0 },
                    {
                        yPercent: 0,
                        opacity: 1,
                        duration: 0.85,
                        stagger: 0.055,
                        clearProps: "transform",
                    },
                    contentStart + 0.06,
                );
            }

            if (desc) {
                tl.fromTo(
                    desc,
                    { y: 16, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.65, clearProps: "transform" },
                    contentStart + 0.22,
                );
            }

            if (cta) {
                tl.fromTo(
                    cta,
                    { y: 14, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.55, clearProps: "transform" },
                    contentStart + 0.32,
                );
            }

            if (search) {
                tl.fromTo(
                    search,
                    { y: 24, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.75, clearProps: "transform" },
                    contentStart + 0.36,
                );
            }

            if (controls.length > 0) {
                tl.fromTo(
                    controls,
                    { y: 12, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, clearProps: "transform" },
                    contentStart + 0.38,
                );
            }

            fallbackTimer = window.setTimeout(() => {
                if (!hasCompletedIntroRef.current) {
                    finishIntro();
                }
            }, 2400);
        });

        return () => {
            if (fallbackTimer !== undefined) {
                window.clearTimeout(fallbackTimer);
            }
            mm.revert();
        };
    }, []);

    useEffect(() => {
        if (!hasCompletedIntroRef.current) {
            return;
        }

        const root = sectionRef.current;
        if (!root) {
            return;
        }

        const { gsap } = getGsap();
        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
            const activeSlide = root.querySelector<HTMLElement>('[data-slide-active="true"]') ?? root;
            const badge = activeSlide.querySelector("[data-hero-badge]");
            const words = activeSlide.querySelectorAll("[data-hero-word]");
            const desc = activeSlide.querySelector("[data-hero-desc]");
            const cta = activeSlide.querySelector("[data-hero-cta]");

            const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

            if (badge) {
                tl.fromTo(
                    badge,
                    { y: 14, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5, clearProps: "transform" },
                    0,
                );
            }

            if (words.length > 0) {
                tl.fromTo(
                    words,
                    { yPercent: 112, opacity: 0 },
                    {
                        yPercent: 0,
                        opacity: 1,
                        duration: 0.75,
                        stagger: 0.05,
                        clearProps: "transform",
                    },
                    0.05,
                );
            }

            if (desc) {
                tl.fromTo(
                    desc,
                    { y: 16, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.6, clearProps: "transform" },
                    0.18,
                );
            }

            if (cta) {
                tl.fromTo(
                    cta,
                    { y: 14, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5, clearProps: "transform" },
                    0.26,
                );
            }
        });

        return () => mm.revert();
    }, [activeIndex, slides.length]);

    useEffect(() => {
        const root = sectionRef.current;
        if (!root) {
            return;
        }

        const { gsap } = getGsap();
        const mm = gsap.matchMedia();

        mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
            const bgLayers = root.querySelectorAll("[data-hero-bg-layer]");
            const copyLayers = root.querySelectorAll("[data-hero-copy]");
            const searchLayer = root.querySelector("[data-hero-search]");

            if (bgLayers.length > 0) {
                gsap.to(bgLayers, {
                    yPercent: 14,
                    ease: "none",
                    scrollTrigger: {
                        trigger: root,
                        start: "top top",
                        end: "bottom top",
                        scrub: 0.6,
                    },
                });
            }

            if (copyLayers.length > 0) {
                gsap.to(copyLayers, {
                    y: -44,
                    opacity: 0.35,
                    ease: "none",
                    scrollTrigger: {
                        trigger: root,
                        start: "top top",
                        end: "bottom top",
                        scrub: 0.6,
                    },
                });
            }

            if (searchLayer) {
                gsap.to(searchLayer, {
                    y: -16,
                    ease: "none",
                    scrollTrigger: {
                        trigger: root,
                        start: "top top",
                        end: "bottom top",
                        scrub: 0.6,
                    },
                });
            }
        });

        return () => mm.revert();
    }, [slides.length]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (slides.length <= 1) {
            return;
        }

        const targetTag = (e.target as HTMLElement).tagName;
        if (targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT") {
            return;
        }

        if (e.key === "ArrowRight") {
            e.preventDefault();
            handleNext();
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            handlePrevious();
        }
    };

    const handleScrollToContent = () => {
        const target =
            document.querySelector("#proyectos") ?? document.querySelector("#propiedades");
        if (target) {
            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
            ).matches;
            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start",
            });
        }
    };

    const showArrows = Boolean(slider?.show_arrows && slides.length > 1);
    const showIndicators = Boolean(slider?.show_indicators && slides.length > 1);

    const introOverlay = !introComplete ? (
        <div
            ref={introRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
            <div
                data-intro-backdrop
                className="absolute inset-0 bg-[#060b16]/80 backdrop-blur-2xl"
            />
            <div
                data-intro-frame
                className="relative overflow-hidden shadow-2xl shadow-black/70 ring-1 ring-white/15"
            >
                <img
                    src={firstSlideImage}
                    alt={firstSlideTitle}
                    fetchPriority="high"
                    className="size-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060b16]/70 via-transparent to-[#060b16]/40" />
            </div>
        </div>
    ) : null;

    if (slides.length === 0) {
        return (
            <section
                ref={sectionRef}
                id="inicio"
                className="relative isolate flex min-h-svh w-full flex-col justify-between overflow-hidden bg-[#060b16] md:h-svh md:min-h-[700px]"
            >
                {introOverlay}
                <div
                    data-hero-bg-layer
                    className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
                >
                    <img
                        src="/images/bg-hero.webp"
                        alt="RUVAR Bienes Raíces"
                        fetchPriority="high"
                        className="ruvar-hero-ken-burns size-full object-cover object-center"
                    />
                </div>
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#060b16] via-[#060b16]/65 to-[#060b16]/50"
                />

                <div
                    className={`flex flex-1 items-center px-6 pt-28 pb-10 md:px-20 lg:px-24 ${
                        searchSlot ? "md:items-start md:pt-28 lg:pt-32 md:pb-64" : "py-24"
                    }`}
                >
                    <div
                        data-hero-copy
                        className={`mx-auto flex flex-col items-center text-center md:mx-0 md:items-start md:text-left ${
                            searchSlot ? "max-w-3xl space-y-3.5" : "max-w-5xl space-y-5"
                        }`}
                    >
                        <div data-hero-badge>
                            <RuvarBadge tone="dark">
                                <Sparkles className="size-3.5 text-amber-400" />
                                <span>Portafolio Inmobiliario Exclusivo</span>
                            </RuvarBadge>
                        </div>

                        <h1
                            aria-label="RUVAR BIENES RAÍCES"
                            className={`font-bold uppercase tracking-tight text-white ${
                                searchSlot
                                    ? "text-2xl sm:text-4xl lg:text-[2.75rem]"
                                    : "text-4xl sm:text-5xl lg:text-6xl"
                            }`}
                        >
                            <span
                                aria-hidden="true"
                                className="inline-flex flex-wrap justify-center gap-x-[0.26em] md:justify-start"
                            >
                                {["RUVAR", "BIENES", "RAÍCES"].map((word) => (
                                    <span key={word} className="inline-block overflow-hidden py-[0.04em]">
                                        <span data-hero-word className="inline-block">
                                            {word}
                                        </span>
                                    </span>
                                ))}
                            </span>
                        </h1>

                        <p
                            data-hero-desc
                            className={`leading-relaxed text-slate-300 ${
                                searchSlot
                                    ? "max-w-xl text-xs sm:text-sm lg:text-base"
                                    : "max-w-2xl text-sm sm:text-base"
                            }`}
                        >
                            Propiedades residenciales de alto nivel, proyectos exclusivos y asesoría
                            patrimonial integral.
                        </p>

                        <div data-hero-cta className="pt-1">
                            <RuvarButton
                                href="#propiedades"
                                variant="primary"
                                size={searchSlot ? "md" : "lg"}
                                onClick={(e) => {
                                    e.preventDefault();
                                    document
                                        .querySelector("#propiedades")
                                        ?.scrollIntoView({ behavior: "smooth" });
                                }}
                            >
                                <span>Explorar Propiedades</span>
                                <ArrowRight className="size-4" />
                            </RuvarButton>
                        </div>
                    </div>
                </div>

                {searchSlot && (
                    <div
                        data-hero-search
                        className="relative z-20 w-full px-4 pb-8 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-10 md:px-12 md:pb-0 lg:bottom-12"
                    >
                        <div className="mx-auto w-full max-w-7xl md:pointer-events-auto">
                            {searchSlot}
                        </div>
                    </div>
                )}
            </section>
        );
    }

    return (
        <section
            ref={sectionRef}
            id="inicio"
            data-paused={isPaused ? "true" : "false"}
            aria-roledescription="carousel"
            aria-label={slider?.name || "Carrusel principal RUVAR"}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
            onKeyDown={handleKeyDown}
            className="relative isolate flex min-h-svh w-full flex-col justify-between overflow-hidden bg-[#060b16] md:block md:h-svh md:min-h-[700px] lg:min-h-[720px]"
        >
            {introOverlay}
            {/* Slides */}
            <div data-hero-slide-stage className="relative min-h-[540px] flex-1 md:size-full">
                {slides.map((slide, index) => {
                    const isActive = index === activeIndex;
                    const hasDescription = Boolean(
                        slide.description && slide.description.trim().length > 0,
                    );
                    const HeadingTag = isActive ? "h1" : "h2";

                    return (
                        <div
                            key={slide.id}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${index + 1} de ${slides.length}`}
                            aria-hidden={!isActive}
                            data-slide-active={isActive ? "true" : "false"}
                            className={`absolute inset-0 size-full overflow-hidden transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                            }`}
                        >
                            {/* Full-bleed background image */}
                            <div
                                data-hero-bg-layer
                                className="pointer-events-none absolute inset-0 overflow-hidden"
                            >
                                <img
                                    src={slide.image_url}
                                    alt={slide.title}
                                    fetchPriority={index === 0 ? "high" : "low"}
                                    loading={index === 0 ? undefined : "lazy"}
                                    className={`size-full object-cover object-center ${
                                        isActive ? "ruvar-hero-ken-burns" : "scale-100"
                                    }`}
                                />
                            </div>

                            {/* Editorial dark scrim */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b16] via-[#060b16]/45 to-[#060b16]/55"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060b16]/85 via-[#060b16]/45 to-transparent"
                            />

                            {/* Slide Content — smaller and shifted higher on desktop when search overlay is present */}
                            <div
                                className={`relative z-10 flex size-full w-full flex-col items-center justify-center px-6 pt-24 pb-16 text-center md:items-start md:px-20 md:text-left lg:px-24 ${
                                    searchSlot
                                        ? "md:pb-68 md:pt-24 lg:pb-64 lg:pt-24"
                                        : "md:pb-16 md:pt-28"
                                }`}
                            >
                                <div
                                    data-hero-copy
                                    className={`flex flex-col items-center md:items-start ${
                                        searchSlot
                                            ? "max-w-3xl space-y-3 lg:space-y-3.5"
                                            : "max-w-5xl space-y-4 lg:space-y-5"
                                    }`}
                                >
                                    {slide.badge_text && slide.badge_text.trim().length > 0 && (
                                        <div data-hero-badge>
                                            <RuvarBadge tone="dark">
                                                {slide.badge_icon ? (
                                                    <LucideIconByName
                                                        name={slide.badge_icon}
                                                        className="size-3.5 text-sky-400"
                                                    />
                                                ) : (
                                                    <span className="size-1.5 bg-sky-400" />
                                                )}
                                                <span>{slide.badge_text}</span>
                                            </RuvarBadge>
                                        </div>
                                    )}

                                    <HeadingTag
                                        aria-label={slide.title}
                                        className={`font-bold uppercase leading-[1.08] tracking-tight text-white drop-shadow-sm ${
                                            searchSlot
                                                ? "text-2xl sm:text-4xl lg:text-[2.75rem]"
                                                : "text-3xl sm:text-5xl lg:text-6xl"
                                        }`}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="inline-flex flex-wrap justify-center gap-x-[0.26em] md:justify-start"
                                        >
                                            {slide.title
                                                .split(/\s+/)
                                                .filter(Boolean)
                                                .map((word, wordIdx) => (
                                                    <span
                                                        key={`${slide.id}-w-${wordIdx}`}
                                                        className="inline-block overflow-hidden py-[0.04em]"
                                                    >
                                                        <span
                                                            data-hero-word
                                                            className="inline-block"
                                                        >
                                                            {word}
                                                        </span>
                                                    </span>
                                                ))}
                                        </span>
                                    </HeadingTag>

                                    {hasDescription && (
                                        <p
                                            data-hero-desc
                                            className={`leading-relaxed text-slate-200/95 ${
                                                searchSlot
                                                    ? "max-w-xl text-xs sm:text-sm lg:text-base"
                                                    : "max-w-2xl text-sm sm:text-base lg:text-lg"
                                            }`}
                                        >
                                            {slide.description}
                                        </p>
                                    )}

                                    {slide.button_label && slide.button_action && (
                                        <div data-hero-cta className="pt-1">
                                            <SlideActionButton
                                                slide={slide}
                                                compact={Boolean(searchSlot)}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* Previous / Next Controls (Aligned with upper slide content on desktop) */}
                {showArrows && (
                    <div
                        data-hero-controls
                        className={`pointer-events-none absolute bottom-4 right-5 z-20 flex items-center gap-2 md:inset-x-0 md:bottom-auto md:right-auto md:w-full md:-translate-y-1/2 md:justify-between md:px-6 lg:px-8 ${
                            searchSlot ? "md:top-[36%]" : "md:top-1/2"
                        }`}
                    >
                        <RuvarIconButton
                            onClick={handlePrevious}
                            aria-label="Diapositiva anterior"
                            className="pointer-events-auto"
                        >
                            <ChevronLeft className="size-5" />
                        </RuvarIconButton>

                        <RuvarIconButton
                            onClick={handleNext}
                            aria-label="Siguiente diapositiva"
                            className="pointer-events-auto"
                        >
                            <ChevronRight className="size-5" />
                        </RuvarIconButton>
                    </div>
                )}

                {/* Mobile-only slide indicators when searchSlot sits below the slide */}
                {searchSlot && showIndicators && (
                    <nav
                        data-hero-controls
                        aria-label="Seleccionar diapositiva"
                        className="absolute bottom-4 left-5 z-20 flex items-center gap-1 md:hidden"
                    >
                        {slides.map((slide, index) => {
                            const isCurrent = index === activeIndex;

                            return (
                                <button
                                    key={slide.id}
                                    type="button"
                                    onClick={() => goToSlide(index, true)}
                                    aria-label={`Ir a la diapositiva ${index + 1}: ${slide.title}`}
                                    aria-current={isCurrent ? "true" : undefined}
                                    style={{ touchAction: "manipulation" }}
                                    className="group flex min-h-8 min-w-8 items-center justify-center p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                                >
                                    <span
                                        style={{ "--ruvar-chamfer": "2px" } as React.CSSProperties}
                                        className={`ruvar-chamfer block h-1.5 transition-all duration-300 ${
                                            isCurrent
                                                ? "w-8 bg-white ring-1 ring-sky-400/70"
                                                : "w-3.5 bg-white/35 group-hover:bg-white/65"
                                        }`}
                                    />
                                </button>
                            );
                        })}
                    </nav>
                )}
            </div>

            {/* Screen reader live region for user-triggered slide changes */}
            <p className="sr-only" role="status" aria-live="polite">
                {hasInteractedRef.current ? announcement : ""}
            </p>

            {/* Bottom Center Search Overlay + Desktop Controls */}
            {searchSlot ? (
                <div className="relative z-20 bg-[#060b16] px-4 pt-5 pb-8 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-10 md:bg-transparent md:px-12 md:py-0 lg:bottom-12">
                    <div className="mx-auto w-full max-w-7xl space-y-2.5">
                        {/* Desktop Indicators + Explore Cue aligned above the compact search card */}
                        <div
                            data-hero-controls
                            className="hidden items-center justify-between md:flex"
                        >
                            {showIndicators ? (
                                <nav
                                    aria-label="Seleccionar diapositiva"
                                    className="pointer-events-auto flex items-center gap-1"
                                >
                                    {slides.map((slide, index) => {
                                        const isCurrent = index === activeIndex;

                                        return (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                onClick={() => goToSlide(index, true)}
                                                aria-label={`Ir a la diapositiva ${index + 1}: ${slide.title}`}
                                                aria-current={isCurrent ? "true" : undefined}
                                                style={{ touchAction: "manipulation" }}
                                                className="group flex min-h-8 min-w-8 items-center justify-center p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                                            >
                                                <span
                                                    style={
                                                        {
                                                            "--ruvar-chamfer": "2px",
                                                        } as React.CSSProperties
                                                    }
                                                    className={`ruvar-chamfer relative block h-1.5 overflow-hidden transition-all duration-300 ${
                                                        isCurrent
                                                            ? "w-10 bg-white/30 ring-1 ring-sky-400/70"
                                                            : "w-4 bg-white/35 group-hover:bg-white/65"
                                                    }`}
                                                >
                                                    {isCurrent && (
                                                        <span
                                                            key={`${slide.id}-${activeIndex}`}
                                                            style={
                                                                {
                                                                    "--ruvar-slide-duration": `${intervalMs}ms`,
                                                                } as React.CSSProperties
                                                            }
                                                            className={
                                                                isAutoplayActive
                                                                    ? "ruvar-slide-progress-fill absolute inset-0 bg-white"
                                                                    : "absolute inset-0 bg-white"
                                                            }
                                                        />
                                                    )}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            ) : (
                                <div />
                            )}

                            <div className="pointer-events-auto">
                                <RuvarButton
                                    onClick={handleScrollToContent}
                                    variant="outline"
                                    size="sm"
                                    aria-label="Desplazar hacia proyectos y propiedades"
                                >
                                    <span>Explorar</span>
                                    <ArrowDown className="ruvar-scroll-cue size-3.5" />
                                </RuvarButton>
                            </div>
                        </div>

                        <div data-hero-search className="md:pointer-events-auto">
                            {searchSlot}
                        </div>
                    </div>
                </div>
            ) : (
                /* Default Bottom Controls Row when no searchSlot is provided */
                <div
                    data-hero-controls
                    className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex w-full items-center justify-between px-6 md:bottom-8 md:px-12 lg:px-16"
                >
                    {showIndicators ? (
                        <nav
                            aria-label="Seleccionar diapositiva"
                            className="pointer-events-auto flex items-center gap-1"
                        >
                            {slides.map((slide, index) => {
                                const isCurrent = index === activeIndex;

                                return (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => goToSlide(index, true)}
                                        aria-label={`Ir a la diapositiva ${index + 1}: ${slide.title}`}
                                        aria-current={isCurrent ? "true" : undefined}
                                        style={{ touchAction: "manipulation" }}
                                        className="group flex min-h-8 min-w-8 items-center justify-center p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                                    >
                                        <span
                                            style={
                                                { "--ruvar-chamfer": "2px" } as React.CSSProperties
                                            }
                                            className={`ruvar-chamfer block h-1.5 transition-all duration-300 ${
                                                isCurrent
                                                    ? "w-10 bg-white ring-1 ring-sky-400/70"
                                                    : "w-4 bg-white/35 group-hover:bg-white/65"
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </nav>
                    ) : (
                        <div />
                    )}

                    <div className="pointer-events-auto hidden sm:block">
                        <RuvarButton
                            onClick={handleScrollToContent}
                            variant="outline"
                            size="sm"
                            aria-label="Desplazar hacia proyectos y propiedades"
                        >
                            <span>Explorar</span>
                            <ArrowDown className="ruvar-scroll-cue size-3.5" />
                        </RuvarButton>
                    </div>
                </div>
            )}
        </section>
    );
}
