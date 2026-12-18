import { Head } from "@inertiajs/react";
import { FolderKanban, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
} from "@/components/public";
import { ProjectCard } from "@/components/showcase/project-card";
import { DEFAULT_OG_IMAGE_PATH, resolvePublicUrl } from "@/lib/whatsapp";
import type { ProjectItem } from "@/types/real-estate";

interface PublicProjectsIndexProps {
    projects: ProjectItem[];
    filters: {
        search: string;
    };
}

export default function PublicProjectsIndex({ projects, filters }: PublicProjectsIndexProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");

    const filteredProjects = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) {
            return projects;
        }

        return projects.filter(
            (project) =>
                project.name.toLowerCase().includes(q) ||
                project.location.toLowerCase().includes(q) ||
                (project.description?.toLowerCase().includes(q) ?? false) ||
                project.amenities.some((amenity) => amenity.label.toLowerCase().includes(q)),
        );
    }, [projects, searchQuery]);

    return (
        <>
            <Head title="Proyectos Inmobiliarios - Ruvar Bienes Raíces">
                <meta
                    head-key="description"
                    name="description"
                    content="Explora todos los proyectos residenciales y desarrollos inmobiliarios exclusivos de RUVAR Bienes Raíces."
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
                                        <FolderKanban className="size-3.5" />
                                        <span>Desarrollos Exclusivos</span>
                                    </RuvarBadge>

                                    <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        Proyectos Inmobiliarios
                                    </h1>

                                    <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                                        Comunidades privadas, torres residenciales y complejos
                                        urbanísticos diseñados con visión arquitectónica y alta
                                        plusvalía.
                                    </p>
                                </div>

                                <RuvarBadge tone="emerald">
                                    <FolderKanban className="size-3.5" />
                                    <span>
                                        {filteredProjects.length}{" "}
                                        {filteredProjects.length === 1
                                            ? "Proyecto Disponible"
                                            : "Proyectos Disponibles"}
                                    </span>
                                </RuvarBadge>
                            </div>

                            {/* Search Bar */}
                            <RuvarSurface chamfer="12px" innerClassName="p-2.5 sm:p-3">
                                <div className="relative flex items-center">
                                    <Search className="pointer-events-none absolute left-3.5 size-4 text-slate-400" />
                                    <input
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Buscar proyecto por nombre, ubicación o amenidad..."
                                        className="h-11 w-full bg-[#060b16] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-hidden"
                                    />
                                </div>
                            </RuvarSurface>
                        </div>
                    </section>

                    {/* Projects Grid */}
                    <section className="py-14 md:py-20">
                        <div className="mx-auto max-w-7xl px-6 md:px-12">
                            {filteredProjects.length === 0 ? (
                                <RuvarSurface
                                    chamfer="16px"
                                    innerClassName="flex flex-col items-center justify-center p-14 text-center"
                                >
                                    <FolderKanban className="size-10 text-slate-500" />
                                    <h2 className="mt-4 text-lg font-bold text-white">
                                        No se encontraron proyectos
                                    </h2>
                                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                                        {searchQuery
                                            ? "Prueba ajustando los términos de búsqueda para explorar otros desarrollos disponibles."
                                            : "Próximamente presentaremos nuevos desarrollos residenciales y comerciales."}
                                    </p>
                                    {searchQuery && (
                                        <div className="mt-5">
                                            <RuvarButton
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setSearchQuery("")}
                                            >
                                                Limpiar búsqueda
                                            </RuvarButton>
                                        </div>
                                    )}
                                </RuvarSurface>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredProjects.map((project) => (
                                        <ProjectCard key={project.id} project={project} />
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
