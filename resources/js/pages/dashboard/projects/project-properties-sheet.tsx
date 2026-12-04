import { router } from "@inertiajs/react";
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
import { PropertySheet } from "../properties/property-sheet";
import type { PropertyItem } from "../properties/types";
import { PropertyAssignmentPicker } from "./property-assignment-picker";
import type { ProjectItem } from "./types";

interface ProjectPropertiesSheetProps {
    project: ProjectItem | null;
    onOpenChange: (open: boolean) => void;
    availableProperties: PropertyItem[];
    canManageProperties: boolean;
}

export function ProjectPropertiesSheet({
    project,
    onOpenChange,
    availableProperties,
    canManageProperties,
}: ProjectPropertiesSheetProps) {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [createdProperties, setCreatedProperties] = useState<PropertyItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isPropertySheetOpen, setIsPropertySheetOpen] = useState(false);

    useEffect(() => {
        setCreatedProperties([]);
        setSelectedIds(project?.property_ids ?? []);
    }, [project]);

    const mergedProperties = useMemo(() => {
        const byId = new Map<number, PropertyItem>();
        for (const prop of createdProperties) {
            byId.set(prop.id, prop);
        }
        for (const prop of availableProperties) {
            if (!byId.has(prop.id)) {
                byId.set(prop.id, prop);
            }
        }
        return Array.from(byId.values());
    }, [createdProperties, availableProperties]);

    const handleToggleProperty = (propertyId: number) => {
        setSelectedIds((prev) =>
            prev.includes(propertyId)
                ? prev.filter((id) => id !== propertyId)
                : [...prev, propertyId],
        );
    };

    const handlePropertyCreated = (newProperty: PropertyItem) => {
        setCreatedProperties((prev) => [newProperty, ...prev]);
        setSelectedIds((prev) =>
            prev.includes(newProperty.id) ? prev : [...prev, newProperty.id],
        );
        router.reload({ only: ["projects", "availableProperties", "stats"] });
    };

    const handleSave = () => {
        if (!project || isSaving) {
            return;
        }

        setIsSaving(true);
        router.patch(
            `/dashboard/proyectos/${project.id}/propiedades`,
            { property_ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Propiedades del proyecto actualizadas.");
                    onOpenChange(false);
                },
                onError: () => {
                    toast.error("No se pudieron actualizar las propiedades del proyecto.");
                },
                onFinish: () => {
                    setIsSaving(false);
                },
            },
        );
    };

    return (
        <>
            <Sheet open={Boolean(project)} onOpenChange={onOpenChange}>
                <SheetContent
                    side="right"
                    className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-2xl sm:p-8 lg:max-w-3xl dark:bg-[#0d1627]"
                >
                    {project && (
                        <>
                            <div className="space-y-6">
                                <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                                    <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                        Asignar Propiedades
                                    </SheetTitle>
                                    <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                                        Gestiona las propiedades vinculadas a{" "}
                                        <strong className="text-slate-800 dark:text-slate-200">
                                            {project.name}
                                        </strong>{" "}
                                        ({project.location}).
                                    </SheetDescription>
                                </SheetHeader>

                                <PropertyAssignmentPicker
                                    projectId={project.id}
                                    selectedPropertyIds={selectedIds}
                                    onToggleProperty={handleToggleProperty}
                                    availableProperties={mergedProperties}
                                    canManageProperties={canManageProperties}
                                    onOpenNewPropertySheet={() => setIsPropertySheetOpen(true)}
                                    listHeightClass="max-h-[55vh]"
                                />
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
                                    Guardar Asignación
                                </Button>
                            </SheetFooter>
                        </>
                    )}
                </SheetContent>
            </Sheet>

            {canManageProperties && project && (
                <PropertySheet
                    isOpen={isPropertySheetOpen}
                    onOpenChange={setIsPropertySheetOpen}
                    property={null}
                    defaultProjectId={project.id}
                    lockProject
                    onCreated={handlePropertyCreated}
                />
            )}
        </>
    );
}
