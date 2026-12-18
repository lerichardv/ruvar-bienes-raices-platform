import { useForm } from "@inertiajs/react";
import React, { useEffect } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import { SliderForm } from "./slider-form";
import type { SliderFormData, SliderItem } from "./types";

interface SliderSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    slider: SliderItem | null;
}

function buildInitialData(slider: SliderItem | null): SliderFormData {
    if (!slider) {
        return {
            name: "",
            slug: "",
            description: "",
            autoplay: true,
            autoplay_interval_ms: 6000,
            show_arrows: true,
            show_indicators: true,
            is_active: true,
        };
    }

    return {
        name: slider.name,
        slug: slider.slug,
        description: slider.description ?? "",
        autoplay: slider.autoplay,
        autoplay_interval_ms: slider.autoplay_interval_ms,
        show_arrows: slider.show_arrows,
        show_indicators: slider.show_indicators,
        is_active: slider.is_active,
    };
}

export function SliderSheet({ isOpen, onOpenChange, slider }: SliderSheetProps) {
    const isEditing = Boolean(slider);
    const isHeroSlider = slider?.slug === "hero";

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<SliderFormData>(buildInitialData(null));

    useEffect(() => {
        clearErrors();
        setData(buildInitialData(slider));
    }, [slider, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Configuración del slider actualizada."
                        : "Slider creado exitosamente.",
                );
                onOpenChange(false);
                reset();
            },
            onError: () => {
                toast.error("Revisa los campos de configuración antes de guardar.");
            },
        };

        if (isEditing && slider) {
            put(`/dashboard/sliders/${slider.id}`, options);
            return;
        }

        post("/dashboard/sliders", options);
    };

    return (
        <FormSheet
            open={isOpen}
            onOpenChange={onOpenChange}
            title={isEditing ? "Configurar Slider" : "Nuevo Slider"}
            description="Define el comportamiento de reproducción, controles y estado del slider."
            formId="slider-config-form"
            submitLabel={isEditing ? "Guardar Configuración" : "Crear Slider"}
            processing={processing}
            size="xl"
        >
            <SliderForm
                formId="slider-config-form"
                data={data}
                errors={errors}
                isHeroSlider={isHeroSlider}
                onChange={(field, value) => {
                    setData((prev) => ({ ...prev, [field]: value }));
                    clearErrors(field);
                }}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
