import { router } from "@inertiajs/react";
import { Building2, Check, FolderKanban, MapPin, Search, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import type { PropertyItem, PropertyProjectSummary } from "./types";

interface AssignProjectSheetProps {
    property: PropertyItem | null;
    projects: PropertyProjectSummary[];
    onOpenChange: (open: boolean) => void;
}

export function AssignProjectSheet({ property, projects, onOpenChange }: AssignProjectSheetProps) {
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setSelectedProjectId(property?.project_id ?? null);
        setSearch("");
    }, [property]);

    const filteredProjects = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) {
            return projects;
        }

        return projects.filter(
            (project) =>
                project.name.toLowerCase().includes(query) ||
                project.location.toLowerCase().includes(query),
        );
    }, [projects, search]);

    const handleSave = () => {
        if (!property || isSaving) {
            return;
        }

        const isLocal = property.property_type === "local";
        const basePath = isLocal ? "/dashboard/locales" : "/dashboard/propiedades";

        setIsSaving(true);
        router.patch(
            `${basePath}/${property.id}/proyecto`,
            { project_id: selectedProjectId },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        selectedProjectId !== null
                            ? isLocal
                                ? "Local asignado al proyecto correctamente."
                                : "Propiedad asignada al proyecto correctamente."
                            : isLocal
                              ? "Local desvinculado del proyecto."
                              : "Propiedad desvinculada del proyecto.",
                    );
                    onOpenChange(false);
                },
                onError: () => {
                    toast.error("No se pudo actualizar el proyecto asignado.");
                },
                onFinish: () => {
                    setIsSaving(false);
                },
            },
        );
    };

    return (
        <Sheet open={Boolean(property)} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-lg sm:p-8 dark:bg-[#0d1627]"
            >
                {property && (
                    <>
                        <div className="space-y-5">
                            <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                                <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                    Asignar a Proyecto
                                </SheetTitle>
                                <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                                    Selecciona el proyecto inmobiliario al que pertenece esta
                                    propiedad.
                                </SheetDescription>
                            </SheetHeader>

                            {/* Property Summary */}
                            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-slate-900/40">
                                <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                                    {property.cover_image_url ? (
                                        <img
                                            src={property.cover_image_url}
                                            alt={property.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-full items-center justify-center text-slate-400">
                                            <Building2 className="size-5" />
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                        {property.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {property.listing_type_label} · {property.bedrooms} hab. ·{" "}
                                        {property.area_v2} v²
                                    </p>
                                </div>
                            </div>

                            {/* Previous Project Status Notice */}
                            {property.project?.is_archived && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] font-medium text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-200">
                                    Esta propiedad pertenece actualmente a{" "}
                                    <strong>{property.project.name}</strong>, el cual está{" "}
                                    <strong>Archivado</strong>. Puedes reasignarla a otro proyecto
                                    activo o desvincularla.
                                </div>
                            )}

                            {!property.project && property.deleted_project_name && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2 text-[11px] font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
                                    El proyecto anterior (
                                    <strong>{property.deleted_project_name}</strong>) fue{" "}
                                    <strong>Eliminado</strong>. Selecciona un nuevo proyecto o deja
                                    sin proyecto asignado para limpiar este aviso.
                                </div>
                            )}

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar proyecto por nombre o ubicación..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                                />
                            </div>

                            {/* Options */}
                            <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1">
                                <button
                                    type="button"
                                    onClick={() => setSelectedProjectId(null)}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                        selectedProjectId === null
                                            ? "border-[#0b1a30] bg-slate-50 ring-1 ring-[#0b1a30]/20 dark:border-blue-400 dark:bg-slate-800"
                                            : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                            <XCircle className="size-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                                Sin proyecto asignado
                                            </p>
                                            <p className="text-[11px] text-slate-400">
                                                Propiedad independiente en el catálogo
                                            </p>
                                        </div>
                                    </div>
                                    {selectedProjectId === null && (
                                        <span className="flex size-5 items-center justify-center rounded-full bg-[#0b1a30] text-white dark:bg-blue-600">
                                            <Check className="size-3" />
                                        </span>
                                    )}
                                </button>

                                {filteredProjects.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-slate-400">
                                        No se encontraron proyectos coincidentes.
                                    </p>
                                ) : (
                                    filteredProjects.map((project) => {
                                        const isSelected = selectedProjectId === project.id;

                                        return (
                                            <button
                                                key={project.id}
                                                type="button"
                                                onClick={() => setSelectedProjectId(project.id)}
                                                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                                    isSelected
                                                        ? "border-[#0b1a30] bg-slate-50 ring-1 ring-[#0b1a30]/20 dark:border-blue-400 dark:bg-slate-800"
                                                        : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"
                                                }`}
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                                                        {project.cover_image_url ? (
                                                            <img
                                                                src={project.cover_image_url}
                                                                alt={project.name}
                                                                className="size-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex size-full items-center justify-center text-slate-400">
                                                                <FolderKanban className="size-4" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                            {project.name}
                                                        </p>
                                                        <p className="flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                            <MapPin className="size-3 shrink-0 text-slate-400" />
                                                            <span className="truncate">
                                                                {project.location}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>

                                                {isSelected && (
                                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0b1a30] text-white dark:bg-blue-600">
                                                        <Check className="size-3" />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <SheetFooter className="mt-6 flex flex-row justify-end gap-3 border-t border-slate-100 pt-5 dark:border-white/10">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSaving}
                                className="rounded-xl border-slate-200 px-4 py-2 text-xs hover:bg-slate-50 dark:border-slate-700 cursor-pointer"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSave}
                                disabled={isSaving}
                                className="rounded-xl bg-[#0b1a30] px-6 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#15233c] cursor-pointer"
                            >
                                {isSaving && <Spinner className="mr-2" />}
                                Guardar Proyecto
                            </Button>
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
