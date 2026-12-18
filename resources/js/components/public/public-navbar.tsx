import { Link, usePage } from "@inertiajs/react";
import { ArrowUpRight, Menu, MessageCircle, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { buildWhatsAppHref } from "@/lib/whatsapp";
import { home } from "@/routes";
import type { SiteSettings } from "@/types/auth";
import { RuvarButton, RuvarIconButton } from "./ruvar-button";

interface PublicNavbarProps {
    variant?: "overlay" | "solid";
    introHidden?: boolean;
}

export function PublicNavbar({ variant = "overlay", introHidden = false }: PublicNavbarProps) {
    const { url, props } = usePage<{ siteSettings?: SiteSettings }>();
    const siteSettings = props.siteSettings;
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isIntroHidden, setIsIntroHidden] = useState(introHidden);

    useEffect(() => {
        setIsIntroHidden(introHidden);
    }, [introHidden]);

    useEffect(() => {
        if (!introHidden) {
            return;
        }

        const handleReveal = () => {
            setIsIntroHidden(false);
        };

        window.addEventListener("ruvar:hero-intro-revealed", handleReveal);
        return () => window.removeEventListener("ruvar:hero-intro-revealed", handleReveal);
    }, [introHidden]);

    useEffect(() => {
        if (variant !== "overlay") {
            return;
        }

        const onScroll = () => {
            setIsScrolled(window.scrollY > 32);
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [variant]);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.documentElement.dataset.mobileMenuOpen = "true";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            delete document.documentElement.dataset.mobileMenuOpen;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [mobileMenuOpen]);

    const contactTarget = buildWhatsAppHref(
        siteSettings,
        "Hola, me gustaría recibir asesoría sobre las propiedades y proyectos de RUVAR Bienes Raíces.",
    );
    const isOverlay = variant === "overlay";

    const isHomeActive = url === "/" || url === "";
    const isSearchActive = url.startsWith("/search");
    const isProjectsActive = url.startsWith("/proyectos");
    const isPropertiesActive = url.startsWith("/propiedades");
    const isLocalesActive = url.startsWith("/locales");
    const isCalculatorActive = url.startsWith("/calculadora");
    const isBlogActive = url.startsWith("/blog");

    const headerClasses = isOverlay
        ? `fixed inset-x-0 top-0 z-40 transition-all duration-700 ease-out ${
              isScrolled || mobileMenuOpen
                  ? "bg-[#060b16]/92 shadow-lg shadow-black/30 backdrop-blur-md"
                  : "bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/45 to-transparent"
          }${isIntroHidden ? " ruvar-navbar-intro-hidden" : ""}`
        : "sticky top-0 z-40 border-b border-white/10 bg-[#060b16]/95 text-slate-100 shadow-lg shadow-black/30 backdrop-blur-md";

    const navLinkClasses = (active: boolean) =>
        `ruvar-nav-link text-xs font-bold uppercase tracking-widest transition-colors ${
            active ? "text-sky-300" : "text-slate-200 hover:text-sky-300"
        }`;

    return (
        <header data-public-navbar className={headerClasses}>
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
                <Link
                    href={home()}
                    className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                >
                    <img
                        src="/images/ruvar-white.webp"
                        alt="RUVAR Bienes Raíces"
                        className="h-11 w-auto object-contain sm:h-12"
                    />
                </Link>

                <nav aria-label="Navegación principal" className="flex items-center gap-3 sm:gap-6">
                    <div className="hidden items-center gap-6 md:flex">
                        <Link
                            href={home()}
                            data-active={isHomeActive ? "true" : undefined}
                            className={navLinkClasses(isHomeActive)}
                        >
                            Inicio
                        </Link>
                        <Link
                            href="/proyectos"
                            data-active={isProjectsActive ? "true" : undefined}
                            className={navLinkClasses(isProjectsActive)}
                        >
                            Proyectos
                        </Link>
                        <Link
                            href="/propiedades"
                            data-active={isPropertiesActive ? "true" : undefined}
                            className={navLinkClasses(isPropertiesActive)}
                        >
                            Propiedades
                        </Link>
                        <Link
                            href="/locales"
                            data-active={isLocalesActive ? "true" : undefined}
                            className={navLinkClasses(isLocalesActive)}
                        >
                            Locales
                        </Link>
                        <Link
                            href="/calculadora"
                            data-active={isCalculatorActive ? "true" : undefined}
                            className={navLinkClasses(isCalculatorActive)}
                        >
                            Calculadora
                        </Link>
                        <Link
                            href="/blog"
                            data-active={isBlogActive ? "true" : undefined}
                            className={navLinkClasses(isBlogActive)}
                        >
                            Blog
                        </Link>
                    </div>

                    <Link
                        href="/search"
                        aria-label="Buscar propiedades y proyectos"
                        title="Buscar"
                        className={`inline-flex size-9 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            isSearchActive ? "text-sky-300" : "text-slate-200 hover:text-sky-300"
                        }`}
                    >
                        <Search className="size-4" aria-hidden="true" />
                    </Link>

                    {contactTarget && (
                        <div className="hidden sm:block">
                            <RuvarButton
                                href={contactTarget.href}
                                openInNewTab={contactTarget.isExternal}
                                variant="outline"
                                size="sm"
                            >
                                <MessageCircle className="size-3.5 text-emerald-400" />
                                <span>Contactar</span>
                                <ArrowUpRight className="size-3.5" />
                            </RuvarButton>
                        </div>
                    )}

                    <div className="md:hidden">
                        <RuvarIconButton
                            size="sm"
                            variant="outline"
                            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="ruvar-mobile-nav-drawer"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                        >
                            {mobileMenuOpen ? (
                                <X className="size-4" />
                            ) : (
                                <Menu className="size-4" />
                            )}
                        </RuvarIconButton>
                    </div>
                </nav>
            </div>

            {/* Fixed Fullscreen Mobile Navigation */}
            <div
                id="ruvar-mobile-nav-drawer"
                role={mobileMenuOpen ? "dialog" : undefined}
                aria-modal={mobileMenuOpen ? true : undefined}
                aria-label="Menú de navegación móvil"
                aria-hidden={!mobileMenuOpen}
                data-open={mobileMenuOpen ? "true" : "false"}
                {...(!mobileMenuOpen ? { inert: true } : {})}
                className="ruvar-mobile-menu fixed inset-0 z-50 flex h-dvh flex-col bg-[#060b16]/96 backdrop-blur-2xl md:hidden"
            >
                {/* Top Bar with Logo + Corner Close Button */}
                <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
                    <Link
                        href={home()}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                    >
                        <img
                            src="/images/ruvar-white.webp"
                            alt="RUVAR Bienes Raíces"
                            className="h-10 w-auto object-contain"
                        />
                    </Link>

                    <RuvarIconButton
                        size="sm"
                        variant="outline"
                        aria-label="Cerrar menú"
                        onClick={() => setMobileMenuOpen(false)}
                        className="group"
                    >
                        <X className="size-4 transition-transform duration-300 group-hover:rotate-90" />
                    </RuvarIconButton>
                </div>

                {/* Scrollable Links List (Optimized for small screens) */}
                <nav
                    aria-label="Navegación móvil"
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                >
                    <ul className="divide-y divide-white/8">
                        {[
                            { href: home(), label: "Inicio", active: isHomeActive },
                            { href: "/proyectos", label: "Proyectos", active: isProjectsActive },
                            {
                                href: "/propiedades",
                                label: "Propiedades",
                                active: isPropertiesActive,
                            },
                            { href: "/locales", label: "Locales", active: isLocalesActive },
                            {
                                href: "/calculadora",
                                label: "Calculadora",
                                active: isCalculatorActive,
                            },
                            { href: "/blog", label: "Blog", active: isBlogActive },
                        ].map((item, idx) => (
                            <li
                                key={item.label}
                                style={
                                    {
                                        "--ruvar-item-delay": `${50 + idx * 40}ms`,
                                    } as React.CSSProperties
                                }
                                className="ruvar-mobile-menu-item"
                            >
                                <Link
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`group flex items-center justify-between py-3.5 text-sm font-bold uppercase tracking-widest transition-colors ${
                                        item.active
                                            ? "text-sky-300"
                                            : "text-slate-200 hover:text-sky-300"
                                    }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <span className="font-mono text-[10px] font-semibold text-slate-500">
                                            0{idx + 1}
                                        </span>
                                        <span>{item.label}</span>
                                    </span>
                                    <ArrowUpRight className="size-4 text-slate-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-300" />
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {/* Bottom Search & Contactar Action Dock */}
                    <div
                        style={{ "--ruvar-item-delay": "300ms" } as React.CSSProperties}
                        className="ruvar-mobile-menu-item mt-6 space-y-3 border-t border-white/10 pt-5"
                    >
                        <RuvarButton
                            href="/search"
                            variant="outline"
                            size="md"
                            onClick={() => setMobileMenuOpen(false)}
                            className="w-full justify-center"
                        >
                            <Search className="size-4 text-sky-400" />
                            <span>Buscar Propiedades</span>
                        </RuvarButton>

                        {contactTarget && (
                            <RuvarButton
                                href={contactTarget.href}
                                openInNewTab={contactTarget.isExternal}
                                variant="primary"
                                size="md"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full justify-center"
                            >
                                <MessageCircle className="size-4 text-emerald-700" />
                                <span>Contactar</span>
                                <ArrowUpRight className="size-4" />
                            </RuvarButton>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
}
