import { Head } from "@inertiajs/react";
import { HeroSlider } from "@/components/landing/hero-slider";
import { PublicNavbar } from "@/components/public";
import { ProjectsShowcase } from "@/components/showcase/projects-showcase";
import { PropertiesShowcase } from "@/components/showcase/properties-showcase";
import type { ProjectItem } from "@/pages/projects/types";
import type { PropertyItem } from "@/pages/properties/types";
import type { SliderItem } from "@/pages/sliders/types";

interface HomePageProps {
    heroSlider: SliderItem | null;
    properties: PropertyItem[];
    projects: ProjectItem[];
}

export default function Index({ heroSlider, properties, projects }: HomePageProps) {
    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
        const target = document.querySelector(selector);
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

    return (
        <>
            <Head title="RUVAR Bienes Raíces — Propiedades y Proyectos Exclusivos">
                <meta
                    head-key="description"
                    name="description"
                    content="RUVAR Bienes Raíces: portafolio exclusivo de residencias de lujo, proyectos inmobiliarios contemporáneos e inversiones patrimoniales."
                />
            </Head>

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col bg-[#060b16] text-slate-100 antialiased selection:bg-sky-400/25 selection:text-white"
            >
                {/* Extracted Public Navbar */}
                <PublicNavbar variant="overlay" />

                {/* Main Content */}
                <main className="flex-1">
                    {/* Full-Width & Full-VH Hero Slider */}
                    <HeroSlider slider={heroSlider} />

                    {/* Reusable Projects Showcase */}
                    <ProjectsShowcase id="proyectos" projects={projects} />

                    {/* Reusable Properties Showcase */}
                    <PropertiesShowcase id="propiedades" properties={properties} />
                </main>

                {/* Dark-Mode Footer */}
                <footer className="border-t border-white/10 bg-[#040811] py-12 text-slate-400">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:px-12 md:text-left">
                        <div className="flex flex-col items-center gap-3 md:items-start">
                            <img
                                src="/images/ruvar-white.webp"
                                alt="RUVAR Bienes Raíces"
                                loading="lazy"
                                className="h-10 w-auto object-contain"
                            />
                            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
                                Gestión integral de propiedades residenciales, proyectos exclusivos
                                y portafolios de inversión inmobiliaria.
                            </p>
                        </div>

                        <div className="flex flex-col items-center gap-4 md:items-end">
                            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-wider text-slate-300">
                                <a
                                    href="#inicio"
                                    onClick={(e) => scrollToSection(e, "#inicio")}
                                    className="transition-colors hover:text-sky-300"
                                >
                                    Inicio
                                </a>
                                <a
                                    href="#proyectos"
                                    onClick={(e) => scrollToSection(e, "#proyectos")}
                                    className="transition-colors hover:text-sky-300"
                                >
                                    Proyectos
                                </a>
                                <a
                                    href="#propiedades"
                                    onClick={(e) => scrollToSection(e, "#propiedades")}
                                    className="transition-colors hover:text-sky-300"
                                >
                                    Propiedades
                                </a>
                            </div>
                            <p className="text-xs text-slate-500">
                                © {new Date().getFullYear()} RUVAR Bienes Raíces. Todos los derechos
                                reservados.
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
