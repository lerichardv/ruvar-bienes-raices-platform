import { router, useForm } from "@inertiajs/react";
import React, { useEffect, useMemo, useState } from "react";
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
import { useGalleryState } from "@/hooks/use-gallery-state";
import { PropertySheet } from "../properties/property-sheet";
import type { PropertyItem } from "../properties/types";
import { ProjectForm } from "./project-form";
import type { ProjectFormData, ProjectItem } from "./types";

interface ProjectSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    project: ProjectItem | null;
    availableProperties: PropertyItem[];
    canManageProperties: boolean;
}

function buildInitialData(project: ProjectItem | null): ProjectFormData {
    if (!project) {
        return {
            name: "",
            location: "",
            description: "",
            is_active: true,
            amenities: [],
            property_ids: [],
            images: [],
            deleted_image_ids: [],
            existing_image_order: [],
            image_order: [],
            cover_selection: "",
        };
    }

    const coverImage = project.images.find((img) => img.is_cover) ?? project.images[0] ?? null;

    return {
        name: project.name,
        location: project.location,
        description: project.description ?? "",
        is_active: project.is_active,
        amenities: project.amenities ?? [],
        property_ids: project.property_ids ?? [],
        images: [],
        deleted_image_ids: [],
        existing_image_order: project.images.map((img) => img.id),
        image_order: project.images.map((img) => `existing:${img.id}`),
        cover_selection: coverImage ? `existing:${coverImage.id}` : "",
    };
}

export function ProjectSheet({
    isOpen,
    onOpenChange,
    project,
    availableProperties,
    canManageProperties,
}: ProjectSheetProps) {
    const isEditing = Boolean(project);
    const [isPropertySheetOpen, setIsPropertySheetOpen] = useState(false);
    const [createdProperties, setCreatedProperties] = useState<PropertyItem[]>([]);

    const {
        galleryItems,
        coverUid,
        setCoverUid,
        resetGallery,
        handleAddFiles,
        handleReorderGallery,
        handleRemoveGalleryItem,
        buildSubmissionPayload,
    } = useGalleryState();

    const { data, setData, post, transform, processing, errors, reset, clearErrors } =
        useForm<ProjectFormData>(buildInitialData(null));

    useEffect(() => {
        clearErrors();
        setCreatedProperties([]);
        const initial = buildInitialData(project);
        setData(initial);
        resetGallery(project?.images ?? []);
    }, [project, isOpen]);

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

    const handlePropertyCreated = (newProperty: PropertyItem) => {
        setCreatedProperties((prev) => [newProperty, ...prev]);
        setData(
            "property_ids",
            data.property_ids.includes(newProperty.id)
                ? data.property_ids
                : [...data.property_ids, newProperty.id],
        );
        router.reload({ only: ["availableProperties", "stats"] });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const galleryPayload = buildSubmissionPayload();

        transform((currentData) => ({
            ...currentData,
            ...(isEditing ? { _method: "put" } : {}),
            is_active: currentData.is_active ? "1" : "0",
            ...galleryPayload,
        }));

        const targetUrl =
            isEditing && project ? `/dashboard/proyectos/${project.id}` : "/dashboard/proyectos";

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Proyecto actualizado exitosamente."
                        : "Proyecto creado exitosamente.",
                );
                onOpenChange(false);
                reset();
            },
            onError: () => {
                toast.error("Revisa los campos del formulario antes de guardar.");
            },
        });
    };

    return (
        <>
            <Sheet open={isOpen} onOpenChange={onOpenChange}>
                <SheetContent
                    side="right"
                    className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-3xl sm:p-8 lg:max-w-4xl dark:bg-[#0d1627]"
                >
                    <div className="space-y-6">
                        <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                            <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                {isEditing ? "Editar Proyecto" : "Nuevo Proyecto"}
                            </SheetTitle>
                            <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                                {isEditing
                                    ? `Actualiza la información, galería, amenidades y propiedades de ${project?.name}.`
                                    : "Registra un nuevo proyecto inmobiliario y asigna propiedades existentes o crea nuevas."}
                            </SheetDescription>
                        </SheetHeader>

                        <ProjectForm
                            formId="project-sheet-form"
                            projectId={project?.id ?? null}
                            data={data}
                            setData={setData}
                            errors={errors as Partial<Record<string, string>>}
                            galleryItems={galleryItems}
                            coverUid={coverUid}
                            onAddFiles={handleAddFiles}
                            onReorderGallery={handleReorderGallery}
                            onSelectCover={setCoverUid}
                            onRemoveGalleryItem={handleRemoveGalleryItem}
                            availableProperties={mergedProperties}
                            canManageProperties={canManageProperties}
                            onOpenNewPropertySheet={() => setIsPropertySheetOpen(true)}
                            onSubmit={handleSubmit}
                        />
                    </div>

                    <SheetFooter className="mt-6 flex flex-row justify-end gap-3 border-t border-slate-100 pt-5 dark:border-white/10">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="rounded-xl border-slate-200 px-4 py-2 text-xs hover:bg-slate-50 dark:border-slate-700 cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="project-sheet-form"
                            disabled={processing}
                            className="rounded-xl bg-[#0b1a30] px-6 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#15233c] cursor-pointer"
                        >
                            {processing && <Spinner className="mr-2" />}
                            {isEditing ? "Guardar Cambios" : "Crear Proyecto"}
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            {/* Reused PropertySheet + PropertyForm for creating a new property inside the Project flow */}
            {canManageProperties && (
                <PropertySheet
                    isOpen={isPropertySheetOpen}
                    onOpenChange={setIsPropertySheetOpen}
                    property={null}
                    defaultProjectId={project?.id ?? null}
                    lockProject={Boolean(project)}
                    onCreated={handlePropertyCreated}
                />
            )}
        </>
    );
}
