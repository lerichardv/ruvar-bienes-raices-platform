import { useForm } from "@inertiajs/react";
import { ImagePlus, Link2, Sparkles } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import type { SlideFormData, SlideItem, SliderItem } from "./types";

interface SlideSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    slider: SliderItem | null;
    slide: SlideItem | null;
}

const ACTION_PRESETS = [
    { label: "Ir a Propiedades", action: "#propiedades" },
    { label: "Ir a Proyectos", action: "#proyectos" },
];

function buildInitialData(slide: SlideItem | null): SlideFormData {
    if (!slide) {
        return {
            title: "",
            description: "",
            button_label: "",
            button_action: "",
            open_in_new_tab: false,
            is_active: true,
            image: null,
        };
    }

    return {
        title: slide.title,
        description: slide.description ?? "",
        button_label: slide.button_label ?? "",
        button_action: slide.button_action ?? "",
        open_in_new_tab: slide.open_in_new_tab,
        is_active: slide.is_active,
        image: null,
    };
}

export function SlideSheet({ isOpen, onOpenChange, slider, slide }: SlideSheetProps) {
    const isEditing = Boolean(slide);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const { data, setData, post, transform, processing, errors, reset, clearErrors } =
        useForm<SlideFormData>(buildInitialData(null));

    useEffect(() => {
        clearErrors();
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

    const handleFileChange = (files: FileList | null) => {
        const file = files?.[0] ?? null;

        if (!file) {
            return;
        }

        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }

        setData("image", file);
        setPreviewUrl(URL.createObjectURL(file));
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
                ? `/sliders/${slider.id}/slides/${slide.id}`
                : `/sliders/${slider.id}/slides`;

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

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-2xl sm:p-8 dark:bg-[#0d1627]"
            >
                <div className="space-y-6">
                    <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                        <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isEditing ? "Editar Diapositiva" : "Nueva Diapositiva"}
                        </SheetTitle>
                        <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                            {slider
                                ? `Slider: ${slider.name} (${slider.slug}). La descripción y el botón son opcionales.`
                                : "Configura el contenido visual de la diapositiva."}
                        </SheetDescription>
                    </SheetHeader>

                    <form id="slide-editor-form" onSubmit={handleSubmit} className="space-y-5">
                        {/* Image Upload & Preview */}
                        <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    Imagen de Fondo {isEditing ? "(Opcional)" : "*"}
                                </Label>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`text-xs font-semibold ${
                                            data.is_active
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        {data.is_active ? "Visible" : "Oculta"}
                                    </span>
                                    <Switch
                                        checked={data.is_active}
                                        onCheckedChange={(checked) => setData("is_active", checked)}
                                    />
                                </div>
                            </div>

                            <label
                                htmlFor="slide-image-input"
                                className="group relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-900/5 transition-colors hover:border-[#0b1a30] dark:border-white/15 dark:bg-slate-950/60 dark:hover:border-sky-400"
                            >
                                {previewUrl ? (
                                    <>
                                        <img
                                            src={previewUrl}
                                            alt="Vista previa de la diapositiva"
                                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity group-hover:opacity-100">
                                            <span className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2 text-xs font-bold text-slate-900 shadow-sm">
                                                <ImagePlus className="size-4" />
                                                Cambiar imagen
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 p-6 text-center">
                                        <div className="flex size-12 items-center justify-center rounded-xl bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                            <ImagePlus className="size-6" />
                                        </div>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                            Haz clic para subir una imagen panorámica (16:9)
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            JPG, PNG o WebP hasta 8 MB. Recomendado 1920×1080px o
                                            superior.
                                        </p>
                                    </div>
                                )}
                                <input
                                    id="slide-image-input"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="sr-only"
                                    onChange={(e) => handleFileChange(e.target.files)}
                                />
                            </label>
                            {errors.image && (
                                <p className="text-xs font-medium text-red-500">{errors.image}</p>
                            )}
                        </section>

                        {/* Content */}
                        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                            <div className="flex items-center gap-2">
                                <Sparkles className="size-4 text-[#0b1a30] dark:text-blue-400" />
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                    Contenido de la Diapositiva
                                </h3>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slide-title" className="text-xs font-bold">
                                    Título Principal *
                                </Label>
                                <Input
                                    id="slide-title"
                                    value={data.title}
                                    onChange={(e) => setData("title", e.target.value)}
                                    placeholder="Ej. Arquitectura Residencial de Alto Nivel"
                                />
                                {errors.title && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slide-description" className="text-xs font-bold">
                                    Descripción (Opcional)
                                </Label>
                                <textarea
                                    id="slide-description"
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) => setData("description", e.target.value)}
                                    placeholder="Deja este campo vacío si no deseas mostrar texto descriptivo en esta diapositiva."
                                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                                />
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Si queda vacío, la sección de descripción no se renderizará en
                                    la página pública.
                                </p>
                                {errors.description && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Optional CTA Button */}
                        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Link2 className="size-4 text-[#0b1a30] dark:text-blue-400" />
                                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        Botón con Acción (Opcional)
                                    </h3>
                                </div>
                                {(data.button_label || data.button_action) && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setData("button_label", "");
                                            setData("button_action", "");
                                        }}
                                        className="text-[11px] font-semibold text-slate-500 underline-offset-2 hover:text-red-500 hover:underline"
                                    >
                                        Quitar botón
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="slide-btn-label" className="text-xs font-bold">
                                        Texto del Botón
                                    </Label>
                                    <Input
                                        id="slide-btn-label"
                                        value={data.button_label}
                                        onChange={(e) => setData("button_label", e.target.value)}
                                        placeholder="Ej. Explorar Propiedades"
                                    />
                                    {errors.button_label && (
                                        <p className="text-xs font-medium text-red-500">
                                            {errors.button_label}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="slide-btn-action" className="text-xs font-bold">
                                        Acción / Enlace
                                    </Label>
                                    <Input
                                        id="slide-btn-action"
                                        value={data.button_action}
                                        onChange={(e) => setData("button_action", e.target.value)}
                                        placeholder="#propiedades o /propiedades/..."
                                    />
                                    {errors.button_action && (
                                        <p className="text-xs font-medium text-red-500">
                                            {errors.button_action}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                    Accesos rápidos:
                                </span>
                                {ACTION_PRESETS.map((preset) => (
                                    <button
                                        key={preset.action}
                                        type="button"
                                        onClick={() => {
                                            if (!data.button_label.trim()) {
                                                setData("button_label", preset.label);
                                            }
                                            setData("button_action", preset.action);
                                        }}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-white/10"
                                    >
                                        {preset.label} ({preset.action})
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0d1627]">
                                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                    Abrir enlace en una nueva pestaña
                                </span>
                                <Switch
                                    checked={data.open_in_new_tab}
                                    onCheckedChange={(checked) =>
                                        setData("open_in_new_tab", checked)
                                    }
                                />
                            </div>
                        </section>
                    </form>
                </div>

                <SheetFooter className="mt-6 border-t border-slate-100 pt-4 dark:border-white/10">
                    <div className="flex w-full items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="slide-editor-form"
                            disabled={processing}
                            className="rounded-xl bg-[#0b1a30] font-bold text-white hover:bg-[#15233c] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                        >
                            {processing && <Spinner className="mr-2 size-4" />}
                            {isEditing ? "Guardar Diapositiva" : "Agregar Diapositiva"}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
