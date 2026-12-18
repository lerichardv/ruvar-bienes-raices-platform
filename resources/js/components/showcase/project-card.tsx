import { Link } from "@inertiajs/react";
import { ArrowUpRight, Building2, FolderKanban, MapPin } from "lucide-react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { RuvarBadge, RuvarButton, RuvarSurface, ShareDropdown } from "@/components/public";
import { buildProjectSharePayload } from "@/lib/share";
import type { ProjectItem } from "@/types/real-estate";

interface ProjectCardProps {
    project: ProjectItem;
}

export function ProjectCard({ project }: ProjectCardProps) {
    const visibleAmenities = project.amenities.slice(0, 3);
    const remainingAmenities = Math.max(0, project.amenities.length - visibleAmenities.length);
    const projectUrl = `/proyectos/${project.slug}`;
    const sharePayload = buildProjectSharePayload(project);

    return (
        <article className="group transition-transform duration-300 hover:-translate-y-1">
            <RuvarSurface
                interactive
                chamfer="16px"
                className="h-full shadow-lg shadow-black/30"
                innerClassName="flex flex-col"
            >
                {/* Cover Image */}
                <Link
                    href={projectUrl}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#070e1c]"
                >
                    {project.cover_image_url ? (
                        <img
                            src={project.cover_image_url}
                            alt={project.name}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center bg-[#091224] text-slate-600">
                            <FolderKanban className="size-10" />
                        </div>
                    )}

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1524] via-[#0d1524]/25 to-transparent"
                    />

                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                        <RuvarBadge tone="emerald" className="shrink-0">
                            <Building2 className="size-3" />
                            <span>
                                {project.properties_count}{" "}
                                {project.properties_count === 1 ? "Unidad" : "Unidades"}
                            </span>
                        </RuvarBadge>

                        <span
                            style={{ "--ruvar-chamfer": "6px" } as React.CSSProperties}
                            className="ruvar-chamfer flex size-8 items-center justify-center bg-[#060b16]/85 text-white opacity-0 ring-1 ring-white/20 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100"
                        >
                            <ArrowUpRight className="size-4" />
                        </span>
                    </div>
                </Link>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2.5">
                        <Link href={projectUrl} className="block">
                            <h3 className="text-xl font-bold tracking-tight text-white transition-colors group-hover:text-sky-300">
                                {project.name}
                            </h3>
                        </Link>

                        {project.location && (
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                <MapPin className="size-3.5 shrink-0 text-sky-400/80" />
                                <span>{project.location}</span>
                            </p>
                        )}

                        {(project.short_description || project.seo_description) && (
                            <p className="line-clamp-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
                                {project.short_description || project.seo_description}
                            </p>
                        )}

                        {visibleAmenities.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {visibleAmenities.map((amenity, idx) => (
                                    <RuvarBadge key={`${amenity.label}-${idx}`} tone="neutral">
                                        {amenity.icon && (
                                            <LucideIconByName
                                                name={amenity.icon}
                                                className="size-3 text-sky-400"
                                            />
                                        )}
                                        <span>{amenity.label}</span>
                                    </RuvarBadge>
                                ))}
                                {remainingAmenities > 0 && (
                                    <RuvarBadge tone="neutral">+{remainingAmenities}</RuvarBadge>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 border-t border-white/10 pt-3.5">
                        <RuvarButton
                            href={projectUrl}
                            variant="subtle"
                            size="md"
                            className="flex-1"
                        >
                            <span>Explorar Proyecto</span>
                            <ArrowUpRight className="size-3.5" />
                        </RuvarButton>

                        <ShareDropdown
                            payload={sharePayload}
                            entityLabel={project.name}
                            variant="icon"
                            size="md"
                        />
                    </div>
                </div>
            </RuvarSurface>
        </article>
    );
}
