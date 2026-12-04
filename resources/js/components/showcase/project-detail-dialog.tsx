import { Link } from "@inertiajs/react";
import { ArrowUpRight, Building2, CheckCircle2, FolderKanban, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { RuvarBadge } from "@/components/public";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { ProjectItem } from "@/pages/projects/types";
import { formatPropertyPrice } from "@/pages/properties/types";

interface ProjectDetailDialogProps {
    project: ProjectItem | null;
    onOpenChange: (open: boolean) => void;
}

export function ProjectDetailDialog({ project, onOpenChange }: ProjectDetailDialogProps) {
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);

    useEffect(() => {
        setActiveImageUrl(project?.cover_image_url ?? project?.images[0]?.url ?? null);
    }, [project]);

    if (!project) {
        return null;
    }

    const activeUnits = project.properties.filter((unit) => unit.is_active);

    return (
        <Dialog open={Boolean(project)} onOpenChange={onOpenChange}>
            <DialogContent className="ruvar-public-site dark max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1524] p-0 text-slate-100 sm:max-w-3xl">
                {/* Main Image Header */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060b16]">
                    {activeImageUrl ? (
                        <img
                            src={activeImageUrl}
                            alt={project.name}
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center text-slate-600">
                            <FolderKanban className="size-12" />
                        </div>
                    )}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1524] via-[#0d1524]/25 to-transparent"
                    />
                    <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
                        <RuvarBadge tone="dark">
                            <MapPin className="size-3.5 text-sky-400" />
                            <span>{project.location}</span>
                        </RuvarBadge>
                        <RuvarBadge tone="emerald">
                            <Building2 className="size-3.5" />
                            <span>
                                {activeUnits.length}{" "}
                                {activeUnits.length === 1
                                    ? "unidad disponible"
                                    : "unidades disponibles"}
                            </span>
                        </RuvarBadge>
                    </div>
                </div>

                {/* Thumbnails */}
                {project.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto px-6 pt-3">
                        {project.images.map((image) => {
                            const isSelected = image.url === activeImageUrl;
                            return (
                                <button
                                    key={image.id}
                                    type="button"
                                    onClick={() => setActiveImageUrl(image.url)}
                                    className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                                        isSelected
                                            ? "border-sky-400 ring-2 ring-sky-400/40"
                                            : "border-white/10 opacity-65 hover:opacity-100"
                                    }`}
                                >
                                    <img
                                        src={image.url}
                                        alt={image.original_name ?? project.name}
                                        className="size-full object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="space-y-6 p-6">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-2xl font-bold uppercase tracking-tight text-white">
                            {project.name}
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-slate-300">
                            {project.description ||
                                "Desarrollo inmobiliario exclusivo con diseño arquitectónico contemporáneo y amenidades integradas."}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Amenities */}
                    {project.amenities.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Amenidades del Proyecto
                            </h4>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {project.amenities.map((amenity, idx) => (
                                    <div
                                        key={`${amenity.label}-${idx}`}
                                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200"
                                    >
                                        {amenity.icon ? (
                                            <LucideIconByName
                                                name={amenity.icon}
                                                className="size-4 shrink-0 text-sky-400"
                                            />
                                        ) : (
                                            <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                                        )}
                                        <span>{amenity.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Active Properties inside this Project */}
                    <div className="space-y-3 border-t border-white/10 pt-5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Propiedades en este Proyecto
                        </h4>

                        {activeUnits.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-white/10 bg-white/5 p-4 text-xs text-slate-400">
                                Próximamente publicaremos las unidades disponibles de este proyecto.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {activeUnits.map((unit) => {
                                    const showDeal = unit.has_deal && unit.deal_price !== null;
                                    const displayPrice = formatPropertyPrice(
                                        showDeal ? unit.deal_price! : unit.price,
                                        unit.currency,
                                        unit.listing_type,
                                    );

                                    return (
                                        <Link
                                            key={unit.id}
                                            href={`/propiedades/${unit.slug}`}
                                            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#070e1c] p-2.5 transition-colors hover:border-sky-400/40 hover:bg-[#111c33]"
                                        >
                                            <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                                                {unit.cover_image_url ? (
                                                    <img
                                                        src={unit.cover_image_url}
                                                        alt={unit.name}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-full items-center justify-center text-slate-600">
                                                        <Building2 className="size-5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-bold text-white group-hover:text-sky-300">
                                                    {unit.name}
                                                </p>
                                                <p className="text-[11px] font-semibold text-slate-400">
                                                    {unit.listing_type_label}
                                                </p>
                                                <p
                                                    className={`mt-0.5 text-xs font-black tabular-nums ${
                                                        showDeal
                                                            ? "text-emerald-400"
                                                            : "text-sky-300"
                                                    }`}
                                                >
                                                    {displayPrice}
                                                </p>
                                            </div>
                                            <ArrowUpRight className="size-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-300" />
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
