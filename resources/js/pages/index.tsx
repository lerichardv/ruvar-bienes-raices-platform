import { Head } from "@inertiajs/react";
import { ContactCta } from "@/components/landing/contact-cta";
import { HeroSlider } from "@/components/landing/hero-slider";
import { PartnersMarquee } from "@/components/landing/partners-marquee";
import { PropertySearchBar } from "@/components/landing/property-search-bar";
import { PublicFooter, PublicNavbar } from "@/components/public";
import { ProjectsShowcase } from "@/components/showcase/projects-showcase";
import { PropertiesShowcase } from "@/components/showcase/properties-showcase";
import { DEFAULT_OG_IMAGE_PATH, resolvePublicUrl } from "@/lib/whatsapp";
import type { ProjectItem, PropertyItem, SliderItem } from "@/types/real-estate";

interface HomePageProps {
    heroSlider: SliderItem | null;
    properties: PropertyItem[];
    locales?: PropertyItem[];
    projects: ProjectItem[];
    totalPropertiesCount: number;
    totalLocalesCount?: number;
    totalProjectsCount: number;
    locationSuggestions?: string[];
}

export default function Index({
    heroSlider,
    properties,
    locales = [],
    projects,
    locationSuggestions = [],
}: HomePageProps) {
    return (
        <>
            <Head title="RUVAR Bienes Raíces — Propiedades y Proyectos Exclusivos">
                <meta
                    head-key="description"
                    name="description"
                    content="RUVAR Bienes Raíces: portafolio exclusivo de residencias de lujo, proyectos inmobiliarios contemporáneos e inversiones patrimoniales."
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
                <PublicNavbar variant="overlay" introHidden />

                <main className="flex-1">
                    <HeroSlider
                        slider={heroSlider}
                        searchSlot={
                            <PropertySearchBar
                                variant="hero"
                                locationSuggestions={locationSuggestions}
                            />
                        }
                    />

                    <PartnersMarquee />

                    <ProjectsShowcase
                        id="proyectos"
                        projects={projects}
                        eyebrow="Desarrollos Destacados"
                        title="Proyectos Inmobiliarios"
                        viewAllHref="/proyectos"
                        viewAllLabel="Ver Todos los Proyectos"
                    />

                    <PropertiesShowcase
                        id="propiedades"
                        properties={properties}
                        eyebrow="Selección Destacada"
                        title="Propiedades Destacadas"
                        viewAllHref="/propiedades"
                        viewAllLabel="Ver Todas las Propiedades"
                    />

                    {locales.length > 0 && (
                        <PropertiesShowcase
                            id="locales"
                            properties={locales}
                            eyebrow="Espacios Comerciales"
                            title="Locales Comerciales"
                            viewAllHref="/locales"
                            viewAllLabel="Ver Todos los Locales"
                        />
                    )}

                    <ContactCta />
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
