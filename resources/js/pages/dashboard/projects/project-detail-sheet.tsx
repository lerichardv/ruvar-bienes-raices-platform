import {
    Building2,
    CalendarClock,
    CheckCircle2,
    FolderKanban,
    MapPin,
    Pencil,
    Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { PropertyPrice } from "../properties/property-price";
import type { ProjectItem } from "./types";

interface ProjectDetailSheetProps {
    project: ProjectItem | null;
    onOpenChange: (open: boolean) => void;
    canManage: boolean;
    onEdit?: (project: ProjectItem) => void;
    onAssignProperties?: (project: ProjectItem) => void;
}

export function ProjectDetailSheet({
    project,
    onOpenChange,
    canManage,
    onEdit,
    onAssignProperties,
}: ProjectDetailSheetProps) {
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);

    useEffect(() => {
        setActiveImageUrl(project?.cover_image_url ?? project?.images[0]?.url ?? null);
    }, [project]);

    return (
        <Sheet open={Boolean(project)} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-2xl sm:p-8 lg:max-w-3xl dark:bg-[#0d1627]"
            >
                {project && (
                    <>
                        <div className="space-y-6">
                            <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                            project.is_active
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                        }`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${
                                                project.is_active
                                                    ? "bg-emerald-500"
                                                    : "bg-slate-400"
                                            }`}
                                        />
                                        {project.is_active ? "Activo" : "Inactivo"}
                                    </span>

                                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        <Building2 className="size-3" />
                                        {project.properties_count}{" "}
                                        {project.properties_count === 1
                                            ? "propiedad"
                                            : "propiedades"}
                                    </span>

                                    {project.deleted_at && (
                                        <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                                            Archivado
                                        </span>
                                    )}
                                </div>

                                <SheetTitle className="mt-2 text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                    {project.name}
                                </SheetTitle>

                                <SheetDescription className="flex items-center gap-1.5 pt-0.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    <MapPin className="size-3.5 text-slate-400" />
                                    <span>{project.location}</span>
                                </SheetDescription>
                            </SheetHeader>

                            {/* Gallery */}
                            {project.images.length > 0 ? (
                                <div className="space-y-2.5">
                                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                                        <img
                                            src={activeImageUrl || project.images[0].url}
                                            alt={project.name}
                                            className="h-64 w-full object-cover"
                                        />
                                    </div>
                                    {project.images.length > 1 && (
                                        <div className="flex gap-2 overflow-x-auto pb-1">
                                            {project.images.map((image) => {
                                                const isActive =
                                                    (activeImageUrl || project.images[0].url) ===
                                                    image.url;

                                                return (
                                                    <button
                                                        key={image.id}
                                                        type="button"
                                                        onClick={() => setActiveImageUrl(image.url)}
                                                        className={`shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                                                            isActive
                                                                ? "border-[#0b1a30] ring-2 ring-[#0b1a30]/30 dark:border-blue-400"
                                                                : "border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700"
                                                        }`}
                                                    >
                                                        <img
                                                            src={image.url}
                                                            alt={
                                                                image.original_name || project.name
                                                            }
                                                            className="size-16 object-cover"
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-slate-900/40">
                                    <FolderKanban className="size-8" />
                                    <span className="mt-2 text-xs">Sin imágenes registradas</span>
                                </div>
                            )}

                            {/* Description */}
                            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-slate-900/30">
                                <h4 className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    Descripción del Proyecto
                                </h4>
                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    {project.description || "Sin descripción registrada."}
                                </p>
                            </div>

                            {/* Amenities */}
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    <Sparkles className="size-4" />
                                    <span>Amenidades ({project.amenities.length})</span>
                                </div>
                                {project.amenities.length === 0 ? (
                                    <p className="text-xs text-slate-400">
                                        Sin amenidades registradas.
                                    </p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {project.amenities.map((amenity, idx) => (
                                            <span
                                                key={`${amenity.label}-${idx}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                            >
                                                {amenity.icon ? (
                                                    <LucideIconByName
                                                        name={amenity.icon}
                                                        className="size-3.5 text-[#0b1a30] dark:text-blue-400"
                                                    />
                                                ) : (
                                                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                                                )}
                                                <span>{amenity.label}</span>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Assigned Properties */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        <Building2 className="size-4" />
                                        <span>
                                            Propiedades Asignadas ({project.properties.length})
                                        </span>
                                    </div>
                                    {canManage && !project.deleted_at && onAssignProperties && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onOpenChange(false);
                                                onAssignProperties(project);
                                            }}
                                            className="text-[11px] font-bold text-[#0b1a30] hover:underline dark:text-blue-400 cursor-pointer"
                                        >
                                            Gestionar propiedades
                                        </button>
                                    )}
                                </div>

                                {project.properties.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-xs text-slate-400 dark:border-white/10 dark:bg-slate-900/30">
                                        Aún no hay propiedades asignadas a este proyecto.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {project.properties.map((property) => (
                                            <div
                                                key={property.id}
                                                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-800/70"
                                            >
                                                <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                                                    {property.cover_image_url ? (
                                                        <img
                                                            src={property.cover_image_url}
                                                            alt={property.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-slate-400">
                                                            <Building2 className="size-4" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                        {property.name}
                                                    </p>
                                                    <span
                                                        className={`mt-0.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                                            property.listing_type === "sale"
                                                                ? "bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300"
                                                                : "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                                                        }`}
                                                    >
                                                        {property.listing_type_label}
                                                    </span>
                                                </div>

                                                <div className="shrink-0 text-right">
                                                    <PropertyPrice
                                                        price={property.price}
                                                        currency={property.currency}
                                                        listingType={property.listing_type}
                                                        hasDeal={property.has_deal}
                                                        dealPrice={property.deal_price}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Timestamps */}
                            <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-[11px] text-slate-400 dark:border-white/10">
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarClock className="size-3.5" />
                                    Creado:{" "}
                                    <strong className="text-slate-600 dark:text-slate-300">
                                        {project.created_at}
                                    </strong>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarClock className="size-3.5" />
                                    Actualizado:{" "}
                                    <strong className="text-slate-600 dark:text-slate-300">
                                        {project.updated_at}
                                    </strong>
                                </span>
                            </div>
                        </div>

                        <SheetFooter className="mt-6 flex flex-row justify-end gap-2 border-t border-slate-100 pt-5 dark:border-white/10">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                className="rounded-xl border-slate-200 text-xs dark:border-slate-700 cursor-pointer"
                            >
                                Cerrar
                            </Button>
                            {canManage && !project.deleted_at && onEdit && (
                                <Button
                                    type="button"
                                    onClick={() => {
                                        onOpenChange(false);
                                        onEdit(project);
                                    }}
                                    className="rounded-xl bg-[#0b1a30] text-xs font-bold text-white hover:bg-[#15233c] cursor-pointer"
                                >
                                    <Pencil className="mr-1.5 size-3.5" />
                                    Editar Proyecto
                                </Button>
                            )}
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
