import { useForm, usePage } from "@inertiajs/react";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import type { SiteSettings } from "@/types/auth";
import { SlideForm } from "./slide-form";
import type {
    SlideActionTypeValue,
    SlideFormData,
    SlideItem,
    SlideProjectOption,
    SlidePropertyOption,
    SliderItem,
} from "./types";

interface SlideSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    slider: SliderItem | null;
    slide: SlideItem | null;
    properties: SlidePropertyOption[];
    projects: SlideProjectOption[];
}

function buildInitialData(slide: SlideItem | null): SlideFormData {
    if (!slide) {
        return {
            badge_text: "RUVAR Bienes Raíces",
            badge_icon: "",
            title: "",
            description: "",
            button_label: "",
            button_action_type: "custom",
            button_action: "",
            button_property_id: "",
            button_project_id: "",
            button_whatsapp_message: "",
            open_in_new_tab: false,
            is_active: true,
            image: null,
        };
    }

    return {
        badge_text: slide.badge_text ?? "",
        badge_icon: slide.badge_icon ?? "",
        title: slide.title,
        description: slide.description ?? "",
        button_label: slide.button_label ?? "",
        button_action_type: slide.button_action_type ?? "custom",
        button_action: slide.button_action_type === "custom" ? (slide.button_action ?? "") : "",
        button_property_id: slide.button_property_id ? String(slide.button_property_id) : "",
        button_project_id: slide.button_project_id ? String(slide.button_project_id) : "",
        button_whatsapp_message: slide.button_whatsapp_message ?? "",
        open_in_new_tab: slide.open_in_new_tab,
        is_active: slide.is_active,
        image: null,
    };
}

export function SlideSheet({
    isOpen,
    onOpenChange,
    slider,
    slide,
    properties,
    projects,
}: SlideSheetProps) {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const isEditing = Boolean(slide);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [targetSearch, setTargetSearch] = useState("");

    const { data, setData, post, transform, processing, errors, reset, clearErrors } =
        useForm<SlideFormData>(buildInitialData(null));

    useEffect(() => {
        clearErrors();
        setTargetSearch("");
        setData(buildInitialData(slide));
        setPreviewUrl(slide?.image_url ?? null);
    }, [slide, slider, isOpen]);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const filteredProperties = useMemo(() => {
        const q = targetSearch.trim().toLowerCase();
        if (!q) {
            return properties;
        }
        return properties.filter(
            (p) =>
                p.name.toLowerCase().includes(q) || p.listing_type_label.toLowerCase().includes(q),
        );
    }, [properties, targetSearch]);

    const filteredProjects = useMemo(() => {
        const q = targetSearch.trim().toLowerCase();
        if (!q) {
            return projects;
        }
        return projects.filter(
            (p) => p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q),
        );
    }, [projects, targetSearch]);

    const selectedProperty = useMemo(
        () => properties.find((p) => String(p.id) === data.button_property_id) ?? null,
        [properties, data.button_property_id],
    );

    const selectedProject = useMemo(
        () => projects.find((p) => String(p.id) === data.button_project_id) ?? null,
        [projects, data.button_project_id],
    );

    const handleFileChange = (files: FileList | null) => {
        const file = files?.[0] ?? null;

        if (!file) {
            return;
        }

        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }

        setData("image", file);
        clearErrors("image");
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleActionTypeChange = (nextType: SlideActionTypeValue) => {
        setTargetSearch("");
        setData("button_action_type", nextType);

        if (nextType === "whatsapp") {
            setData("open_in_new_tab", true);
            if (!data.button_label.trim()) {
                setData("button_label", "Contactar por WhatsApp");
            }
        } else if (nextType === "property" && !data.button_label.trim()) {
            setData("button_label", "Ver Propiedad");
        } else if (nextType === "project" && !data.button_label.trim()) {
            setData("button_label", "Explorar Proyecto");
        }
    };

    const handleClearButton = () => {
        setData("button_label", "");
        setData("button_action_type", "custom");
        setData("button_action", "");
        setData("button_property_id", "");
        setData("button_project_id", "");
        setData("button_whatsapp_message", "");
        setData("open_in_new_tab", false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!slider) {
            return;
        }

        transform((currentData) => ({
            ...currentData,
            ...(isEditing ? { _method: "put" } : {}),
            open_in_new_tab: currentData.open_in_new_tab ? "1" : "0",
            is_active: currentData.is_active ? "1" : "0",
        }));

        const targetUrl =
            isEditing && slide
                ? `/dashboard/sliders/${slider.id}/slides/${slide.id}`
                : `/dashboard/sliders/${slider.id}/slides`;

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Diapositiva actualizada correctamente."
                        : "Diapositiva agregada correctamente.",
                );
                onOpenChange(false);
                reset();
            },
            onError: () => {
                toast.error("Revisa los campos de la diapositiva antes de guardar.");
            },
        });
    };

    const hasAnyButtonConfig = Boolean(
        data.button_label.trim() ||
        data.button_action.trim() ||
        data.button_property_id ||
        data.button_project_id ||
        data.button_whatsapp_message.trim() ||
        data.button_action_type !== "custom",
    );

    const configuredPhone = siteSettings?.phone?.trim() || "";

    return (
        <FormSheet
            open={isOpen}
            onOpenChange={onOpenChange}
            title={isEditing ? "Editar Diapositiva" : "Nueva Diapositiva"}
            description={
                slider
                    ? `Slider: ${slider.name} (${slider.slug}). La descripción y el botón son opcionales.`
                    : "Configura el contenido visual de la diapositiva."
            }
            formId="slide-editor-form"
            submitLabel={isEditing ? "Guardar Diapositiva" : "Agregar Diapositiva"}
            processing={processing}
            size="2xl"
        >
            <SlideForm
                formId="slide-editor-form"
                data={data}
                errors={errors}
                isEditing={isEditing}
                previewUrl={previewUrl}
                targetSearch={targetSearch}
                onTargetSearchChange={setTargetSearch}
                filteredProperties={filteredProperties}
                filteredProjects={filteredProjects}
                selectedProperty={selectedProperty}
                selectedProject={selectedProject}
                hasAnyButtonConfig={hasAnyButtonConfig}
                configuredPhone={configuredPhone}
                onChange={(field, value) => {
                    setData((prev) => ({ ...prev, [field]: value }));
                    clearErrors(field);
                }}
                onFileChange={handleFileChange}
                onActionTypeChange={handleActionTypeChange}
                onClearButton={handleClearButton}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
