import { router, useForm } from "@inertiajs/react";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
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
            city: "",
            short_description: "",
            description: "",
            is_active: true,
            amenities: [],
            faqs: [],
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
        city: project.city ?? "",
        short_description: project.short_description ?? "",
        description: project.description ?? "",
        is_active: project.is_active,
        amenities: project.amenities ?? [],
        faqs: (project.faqs ?? []).map((faq, idx) => ({
            uid: `existing-faq-${faq.id}-${idx}`,
            question: faq.question,
            answer: faq.answer,
        })),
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
        handleAddVideoFiles,
        handleAddVideoLink,
        handleSetVideoThumbnail,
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
            city: currentData.city.trim() || null,
            is_active: currentData.is_active ? "1" : "0",
            faqs: currentData.faqs.map((faq) => ({
                question: faq.question,
                answer: faq.answer,
            })),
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
            <FormSheet
                open={isOpen}
                onOpenChange={onOpenChange}
                title={isEditing ? "Editar Proyecto" : "Nuevo Proyecto"}
                description={
                    isEditing
                        ? `Actualiza la información, galería, amenidades y propiedades de ${project?.name}.`
                        : "Registra un nuevo proyecto inmobiliario y asigna propiedades existentes o crea nuevas."
                }
                formId="project-sheet-form"
                submitLabel={isEditing ? "Guardar Cambios" : "Crear Proyecto"}
                processing={processing}
                size="4xl"
            >
                <ProjectForm
                    formId="project-sheet-form"
                    projectId={project?.id ?? null}
                    data={data}
                    setData={setData}
                    errors={errors as Partial<Record<string, string>>}
                    galleryItems={galleryItems}
                    coverUid={coverUid}
                    onAddFiles={handleAddFiles}
                    onAddVideoFiles={handleAddVideoFiles}
                    onAddVideoLink={handleAddVideoLink}
                    onSetVideoThumbnail={handleSetVideoThumbnail}
                    onReorderGallery={handleReorderGallery}
                    onSelectCover={setCoverUid}
                    onRemoveGalleryItem={handleRemoveGalleryItem}
                    availableProperties={mergedProperties}
                    canManageProperties={canManageProperties}
                    onOpenNewPropertySheet={() => setIsPropertySheetOpen(true)}
                    onSubmit={handleSubmit}
                />
            </FormSheet>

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
