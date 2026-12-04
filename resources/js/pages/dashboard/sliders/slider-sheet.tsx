import { useForm } from "@inertiajs/react";
import { SlidersHorizontal } from "lucide-react";
import React, { useEffect } from "react";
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
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-xl sm:p-8 dark:bg-[#0d1627]"
            >
                <div className="space-y-6">
                    <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                        <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isEditing ? "Configurar Slider" : "Nuevo Slider"}
                        </SheetTitle>
                        <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Define el comportamiento de reproducción, controles y estado del slider.
                        </SheetDescription>
                    </SheetHeader>

                    <form id="slider-config-form" onSubmit={handleSubmit} className="space-y-5">
                        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <SlidersHorizontal className="size-4 text-[#0b1a30] dark:text-blue-400" />
                                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                        Identidad y Estado
                                    </h3>
                                </div>

                                <div className="flex items-center gap-2.5">
                                    <span
                                        className={`text-xs font-semibold ${
                                            data.is_active
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        {data.is_active ? "Activo" : "Inactivo"}
                                    </span>
                                    <Switch
                                        checked={data.is_active}
                                        onCheckedChange={(checked) => setData("is_active", checked)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slider-name" className="text-xs font-bold">
                                    Nombre del Slider *
                                </Label>
                                <Input
                                    id="slider-name"
                                    value={data.name}
                                    onChange={(e) => setData("name", e.target.value)}
                                    placeholder="Ej. Hero Principal"
                                />
                                {errors.name && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slider-slug" className="text-xs font-bold">
                                    Identificador (Slug) *
                                </Label>
                                <Input
                                    id="slider-slug"
                                    value={data.slug}
                                    disabled={isHeroSlider}
                                    onChange={(e) => setData("slug", e.target.value)}
                                    placeholder="Ej. hero"
                                />
                                {isHeroSlider ? (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        El slug <code>hero</code> está reservado para la sección
                                        principal de la página de inicio.
                                    </p>
                                ) : (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Minúsculas, números y guiones (ej.{" "}
                                        <code>proyectos-destacados</code>).
                                    </p>
                                )}
                                {errors.slug && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.slug}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slider-description" className="text-xs font-bold">
                                    Descripción Interna (Opcional)
                                </Label>
                                <textarea
                                    id="slider-description"
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) => setData("description", e.target.value)}
                                    placeholder="Describe dónde se utiliza este slider..."
                                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                                />
                                {errors.description && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </section>

                        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                                Reproducción y Controles
                            </h3>

                            <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-[#0d1627]">
                                <div>
                                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                                        Rotación automática (Autoplay)
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Avanza automáticamente entre las diapositivas activas.
                                    </p>
                                </div>
                                <Switch
                                    checked={data.autoplay}
                                    onCheckedChange={(checked) => setData("autoplay", checked)}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="slider-interval" className="text-xs font-bold">
                                    Intervalo de Autoplay (ms)
                                </Label>
                                <Input
                                    id="slider-interval"
                                    type="number"
                                    min={2000}
                                    max={30000}
                                    step={500}
                                    value={data.autoplay_interval_ms}
                                    onChange={(e) =>
                                        setData(
                                            "autoplay_interval_ms",
                                            Number.parseInt(e.target.value || "6000", 10),
                                        )
                                    }
                                />
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Equivalente a {(data.autoplay_interval_ms / 1000).toFixed(1)}{" "}
                                    segundos por diapositiva (entre 2,000 y 30,000 ms).
                                </p>
                                {errors.autoplay_interval_ms && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.autoplay_interval_ms}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-[#0d1627]">
                                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                                        Mostrar flechas
                                    </span>
                                    <Switch
                                        checked={data.show_arrows}
                                        onCheckedChange={(checked) =>
                                            setData("show_arrows", checked)
                                        }
                                    />
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-[#0d1627]">
                                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                                        Mostrar indicadores
                                    </span>
                                    <Switch
                                        checked={data.show_indicators}
                                        onCheckedChange={(checked) =>
                                            setData("show_indicators", checked)
                                        }
                                    />
                                </div>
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
                            form="slider-config-form"
                            disabled={processing}
                            className="rounded-xl bg-[#0b1a30] font-bold text-white hover:bg-[#15233c] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                        >
                            {processing && <Spinner className="mr-2 size-4" />}
                            {isEditing ? "Guardar Configuración" : "Crear Slider"}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
