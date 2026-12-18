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
                    )}

                    <div className="md:hidden">
                        <RuvarIconButton
                            size="sm"
                            variant="outline"
                            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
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

            {/* Mobile Dropdown Navigation */}
            {mobileMenuOpen && (
                <div className="border-t border-white/10 bg-[#060b16]/95 px-6 py-4 backdrop-blur-md md:hidden">
                    <div className="flex flex-col gap-3">
                        <Link
                            href={home()}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`py-1.5 ${navLinkClasses(isHomeActive)}`}
                        >
                            Inicio
                        </Link>
                        <Link
                            href="/proyectos"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`py-1.5 ${navLinkClasses(isProjectsActive)}`}
                        >
                            Proyectos
                        </Link>
                        <Link
                            href="/propiedades"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`py-1.5 ${navLinkClasses(isPropertiesActive)}`}
                        >
                            Propiedades
                        </Link>
                        <Link
                            href="/locales"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`py-1.5 ${navLinkClasses(isLocalesActive)}`}
                        >
                            Locales
                        </Link>
                        <Link
                            href="/calculadora"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`py-1.5 ${navLinkClasses(isCalculatorActive)}`}
                        >
                            Calculadora
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
