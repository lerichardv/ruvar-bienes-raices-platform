import { useForm } from "@inertiajs/react";
import React, { useEffect, useState } from "react";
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
import { buildFormData, getXsrfToken } from "@/lib/form-data";
import { PropertyForm } from "./property-form";
import type { PropertyFormData, PropertyItem, PropertyProjectSummary } from "./types";

interface PropertySheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    property: PropertyItem | null;
    projects?: PropertyProjectSummary[];
    defaultProjectId?: number | null;
    lockProject?: boolean;
    onCreated?: (property: PropertyItem) => void;
}

function buildInitialData(
    property: PropertyItem | null,
    defaultProjectId: number | null = null,
): PropertyFormData {
    if (!property) {
        return {
            project_id: defaultProjectId !== null ? String(defaultProjectId) : "",
            name: "",
            address: "",
            description: "",
            listing_type: "sale",
            price: "",
            currency: "USD",
            has_deal: false,
            deal_price: "",
            area_source_unit: "v2",
            area_v2: "",
            area_m2: "",
            construction_area_m2: "",
            bedrooms: 3,
            bathrooms: 2,
            floors: 1,
            garage_capacity: 2,
            amenities: [],
            rental_rules: [],
            is_active: true,
            images: [],
            deleted_image_ids: [],
            existing_image_order: [],
            image_order: [],
            cover_selection: "",
        };
    }

    const coverImage = property.images.find((img) => img.is_cover) ?? property.images[0] ?? null;

    return {
        project_id: property.project_id !== null ? String(property.project_id) : "",
        name: property.name,
        address: property.address ?? "",
        description: property.description ?? "",
        listing_type: property.listing_type,
        price: String(property.price),
        currency: property.currency,
        has_deal: property.has_deal,
        deal_price: property.deal_price !== null ? String(property.deal_price) : "",
        area_source_unit: "v2",
        area_v2: String(property.area_v2),
        area_m2: String(property.area_m2),
        construction_area_m2:
            property.construction_area_m2 !== null ? String(property.construction_area_m2) : "",
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        floors: property.floors,
        garage_capacity: property.garage_capacity,
        amenities: property.amenities ?? [],
        rental_rules: property.rental_rules ?? [],
        is_active: property.is_active,
        images: [],
        deleted_image_ids: [],
        existing_image_order: property.images.map((img) => img.id),
        image_order: property.images.map((img) => `existing:${img.id}`),
        cover_selection: coverImage ? `existing:${coverImage.id}` : "",
    };
}

export function PropertySheet({
    isOpen,
    onOpenChange,
    property,
    projects = [],
    defaultProjectId = null,
    lockProject = false,
    onCreated,
}: PropertySheetProps) {
    const isEditing = Boolean(property);
    const [jsonProcessing, setJsonProcessing] = useState(false);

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

    const { data, setData, post, transform, processing, errors, setError, reset, clearErrors } =
        useForm<PropertyFormData>(buildInitialData(null, defaultProjectId));

    useEffect(() => {
        clearErrors();
        const initial = buildInitialData(property, defaultProjectId);
        setData(initial);
        resetGallery(property?.images ?? []);
    }, [property, defaultProjectId, isOpen]);

    const buildNormalizedPayload = (currentData: PropertyFormData) => {
        const galleryPayload = buildSubmissionPayload();
        const resolvedProjectId =
            lockProject && defaultProjectId !== null
                ? String(defaultProjectId)
                : currentData.project_id || null;

        return {
            ...currentData,
            ...(isEditing ? { _method: "put" } : {}),
            project_id: resolvedProjectId,
            address: currentData.address.trim() || null,
            is_active: currentData.is_active ? "1" : "0",
            has_deal: currentData.has_deal ? "1" : "0",
            deal_price:
                currentData.has_deal && currentData.deal_price ? currentData.deal_price : null,
            construction_area_m2: currentData.construction_area_m2 || null,
            rental_rules: currentData.listing_type === "rent" ? currentData.rental_rules : [],
            ...galleryPayload,
        };
    };

    const handleEmbeddedJsonCreate = async () => {
        if (!onCreated) {
            return;
        }

        clearErrors();
        setJsonProcessing(true);

        try {
            const payload = buildNormalizedPayload(data);
            const formData = buildFormData(payload);

            const response = await fetch("/dashboard/propiedades", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "X-XSRF-TOKEN": getXsrfToken(),
                },
                body: formData,
            });

            if (response.status === 422) {
                const body = (await response.json()) as {
                    errors?: Record<string, string[]>;
                };
                if (body.errors) {
                    for (const [field, messages] of Object.entries(body.errors)) {
                        if (messages[0]) {
                            setError(field as keyof PropertyFormData, messages[0]);
                        }
                    }
                }
                toast.error("Revisa los campos del formulario antes de guardar.");
                return;
            }

            if (!response.ok) {
                toast.error("No se pudo crear la propiedad. Intenta nuevamente.");
                return;
            }

            const body = (await response.json()) as { property: PropertyItem };
            toast.success("Propiedad creada y agregada al proyecto.");
            onCreated(body.property);
            onOpenChange(false);
            reset();
        } catch {
            toast.error("Error de conexión al guardar la propiedad.");
        } finally {
            setJsonProcessing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isEditing && onCreated) {
            void handleEmbeddedJsonCreate();
            return;
        }

        transform((currentData) => buildNormalizedPayload(currentData));

        const targetUrl =
            isEditing && property
                ? `/dashboard/propiedades/${property.id}`
                : "/dashboard/propiedades";

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Propiedad actualizada exitosamente."
                        : "Propiedad creada exitosamente.",
                );
                onOpenChange(false);
                reset();
            },
            onError: () => {
                toast.error("Revisa los campos del formulario antes de guardar.");
            },
        });
    };

    const isSubmitting = processing || jsonProcessing;

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-3xl sm:p-8 lg:max-w-4xl dark:bg-[#0d1627]"
            >
                <div className="space-y-6">
                    <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                        <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isEditing ? "Editar Propiedad" : "Nueva Propiedad"}
                        </SheetTitle>
                        <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                            {isEditing
                                ? `Actualiza las especificaciones, precios, galería y amenidades de ${property?.name}.`
                                : "Registra una nueva propiedad en venta o alquiler dentro del catálogo de RUVAR."}
                        </SheetDescription>
                    </SheetHeader>

                    <PropertyForm
                        formId="property-sheet-form"
                        data={data}
                        setData={setData}
                        errors={errors as Partial<Record<string, string>>}
                        projects={projects}
                        lockedProjectId={lockProject ? defaultProjectId : null}
                        galleryItems={galleryItems}
                        coverUid={coverUid}
                        onAddFiles={handleAddFiles}
                        onReorderGallery={handleReorderGallery}
                        onSelectCover={setCoverUid}
                        onRemoveGalleryItem={handleRemoveGalleryItem}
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
                        form="property-sheet-form"
                        disabled={isSubmitting}
                        className="rounded-xl bg-[#0b1a30] px-6 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#15233c] cursor-pointer"
                    >
                        {isSubmitting && <Spinner className="mr-2" />}
                        {isEditing ? "Guardar Cambios" : "Crear Propiedad"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
