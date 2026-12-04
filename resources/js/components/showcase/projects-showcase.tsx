import { FolderKanban } from "lucide-react";
import { useState } from "react";
import { RuvarBadge, RuvarSurface } from "@/components/public";
import type { ProjectItem } from "@/pages/projects/types";
import { ProjectCard } from "./project-card";
import { ProjectDetailDialog } from "./project-detail-dialog";

interface ProjectsShowcaseProps {
    projects: ProjectItem[];
    id?: string;
    eyebrow?: string;
    title?: string;
    subtitle?: string;
}

export function ProjectsShowcase({
    projects,
    id = "proyectos",
    eyebrow = "Desarrollos Exclusivos",
    title = "Proyectos Inmobiliarios",
    subtitle = "Comunidades privadas, torres residenciales y complejos urbanísticos diseñados con visión arquitectónica y alta plusvalía.",
}: ProjectsShowcaseProps) {
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

    return (
        <section
            id={id}
            className="scroll-mt-20 border-t border-white/5 bg-[#070e1c] py-20 md:py-24"
        >
            <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-12">
                {/* Section Header */}
                <div className="max-w-2xl space-y-3">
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
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onSelect={setSelectedProject}
                            />
                        ))}
                    </div>
                )}
            </div>

            <ProjectDetailDialog
                project={selectedProject}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedProject(null);
                    }
                }}
            />
        </section>
    );
}
