import { useForm } from "@inertiajs/react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import { useGalleryState } from "@/hooks/use-gallery-state";
import { buildFormData, getXsrfToken } from "@/lib/form-data";
import { PropertyForm } from "./property-form";
import type { PropertyFormData, PropertyItem, PropertyProjectSummary, PropertyType } from "./types";

interface PropertySheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    property: PropertyItem | null;
    propertyType?: PropertyType;
    projects?: PropertyProjectSummary[];
    defaultProjectId?: number | null;
    lockProject?: boolean;
    onCreated?: (property: PropertyItem) => void;
}

function buildInitialData(
    property: PropertyItem | null,
    defaultProjectId: number | null = null,
    propertyType: PropertyType = "property",
): PropertyFormData {
    if (!property) {
        return {
            project_id: defaultProjectId !== null ? String(defaultProjectId) : "",
            quantity: "1",
            property_type: propertyType,
            name: "",
            address: "",
            city: "",
            short_description: "",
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
        quantity: property.quantity !== null && property.quantity !== undefined ? String(property.quantity) : "1",
        property_type: property.property_type ?? propertyType,
        name: property.name,
        address: property.address ?? "",
        city: property.city ?? "",
        short_description: property.short_description ?? "",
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
    propertyType = "property",
    projects = [],
    defaultProjectId = null,
    lockProject = false,
    onCreated,
}: PropertySheetProps) {
    const isEditing = Boolean(property);
    const isLocal = propertyType === "local";
    const apiBasePath = isLocal ? "/dashboard/locales" : "/dashboard/propiedades";
    const [jsonProcessing, setJsonProcessing] = useState(false);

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

    const { data, setData, post, transform, processing, errors, setError, reset, clearErrors } =
        useForm<PropertyFormData>(buildInitialData(null, defaultProjectId, propertyType));

    useEffect(() => {
        clearErrors();
        const initial = buildInitialData(property, defaultProjectId, propertyType);
        setData(initial);
        resetGallery(property?.images ?? []);
    }, [property, defaultProjectId, propertyType, isOpen]);

    const buildNormalizedPayload = (currentData: PropertyFormData) => {
        const galleryPayload = buildSubmissionPayload();
        const resolvedProjectId =
            lockProject && defaultProjectId !== null
                ? String(defaultProjectId)
                : currentData.project_id || null;

        return {
            ...currentData,
            ...(isEditing ? { _method: "put" } : {}),
            property_type: propertyType,
            project_id: resolvedProjectId,
            quantity: resolvedProjectId ? currentData.quantity || "1" : null,
            address: currentData.address.trim() || null,
            city: currentData.city.trim() || null,
            short_description: currentData.short_description.trim() || null,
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

            const response = await fetch(apiBasePath, {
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
                toast.error(
                    isLocal
                        ? "No se pudo crear el local. Intenta nuevamente."
                        : "No se pudo crear la propiedad. Intenta nuevamente.",
                );
                return;
            }

            const body = (await response.json()) as { property: PropertyItem };
            toast.success(
                isLocal
                    ? "Local creado y agregado al proyecto."
                    : "Propiedad creada y agregada al proyecto.",
            );
            onCreated(body.property);
            onOpenChange(false);
            reset();
        } catch {
            toast.error(
                isLocal
                    ? "Error de conexión al guardar el local."
                    : "Error de conexión al guardar la propiedad.",
            );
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
            isEditing && property ? `${apiBasePath}/${property.id}` : apiBasePath;

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? isLocal
                            ? "Local actualizado exitosamente."
                            : "Propiedad actualizada exitosamente."
                        : isLocal
                          ? "Local creado exitosamente."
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
        <FormSheet
            open={isOpen}
            onOpenChange={onOpenChange}
            title={
                isEditing
                    ? isLocal
                        ? "Editar Local"
                        : "Editar Propiedad"
                    : isLocal
                      ? "Nuevo Local"
                      : "Nueva Propiedad"
            }
            description={
                isEditing
                    ? `Actualiza las especificaciones, precios, galería y amenidades de ${property?.name}.`
                    : isLocal
                      ? "Registra un nuevo local comercial en venta o alquiler dentro del catálogo de RUVAR."
                      : "Registra una nueva propiedad en venta o alquiler dentro del catálogo de RUVAR."
            }
            formId="property-sheet-form"
            submitLabel={
                isEditing ? "Guardar Cambios" : isLocal ? "Crear Local" : "Crear Propiedad"
            }
            processing={isSubmitting}
            size="4xl"
        >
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
                onAddVideoFiles={handleAddVideoFiles}
                onAddVideoLink={handleAddVideoLink}
                onSetVideoThumbnail={handleSetVideoThumbnail}
                onReorderGallery={handleReorderGallery}
                onSelectCover={setCoverUid}
                onRemoveGalleryItem={handleRemoveGalleryItem}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
