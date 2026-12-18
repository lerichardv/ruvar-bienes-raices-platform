import { ArrowRight, FolderKanban } from "lucide-react";
import { useRef } from "react";
import { RuvarBadge, RuvarButton, RuvarSurface } from "@/components/public";
import { useShowcaseReveal } from "@/hooks/use-showcase-reveal";
import type { ProjectItem } from "@/types/real-estate";
import { ProjectCard } from "./project-card";

interface ProjectsShowcaseProps {
    projects: ProjectItem[];
    id?: string;
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    viewAllHref?: string;
    viewAllLabel?: string;
}

export function ProjectsShowcase({
    projects,
    id = "proyectos",
    eyebrow = "Desarrollos Exclusivos",
    title = "Proyectos Inmobiliarios",
    subtitle = "Comunidades privadas, torres residenciales y complejos urbanísticos diseñados con visión arquitectónica y alta plusvalía.",
    viewAllHref,
    viewAllLabel = "Ver Todos los Proyectos",
}: ProjectsShowcaseProps) {
    const sectionRef = useRef<HTMLElement | null>(null);
    useShowcaseReveal(sectionRef);

    return (
        <section
            ref={sectionRef}
            id={id}
            className="scroll-mt-20 border-t border-white/5 bg-[#070e1c] py-20 md:py-24"
        >
            <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-12">
                {/* Section Header */}
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div data-reveal-header className="max-w-2xl space-y-3">
                        <RuvarBadge tone="sky">
                            <FolderKanban className="size-3.5" />
                            <span>{eyebrow}</span>
                        </RuvarBadge>

                        <h2 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                            {title}
                        </h2>

                        <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                            {subtitle}
                        </p>
                    </div>

                    {viewAllHref && projects.length > 0 && (
                        <div data-reveal-header className="shrink-0">
                            <RuvarButton href={viewAllHref} variant="outline" size="md">
                                <span>{viewAllLabel}</span>
                                <ArrowRight className="size-4" />
                            </RuvarButton>
                        </div>
                    )}
                </div>

                {/* Grid */}
                {projects.length === 0 ? (
                    <RuvarSurface
                        chamfer="14px"
                        innerClassName="flex flex-col items-center justify-center p-12 text-center"
                    >
                        <FolderKanban className="size-10 text-slate-500" />
                        <h3 className="mt-3 text-base font-bold text-white">
                            No hay proyectos publicados actualmente
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                            Próximamente presentaremos nuevos desarrollos residenciales y
                            comerciales.
                        </p>
                    </RuvarSurface>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <div key={project.id} data-reveal-card>
                                <ProjectCard project={project} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
