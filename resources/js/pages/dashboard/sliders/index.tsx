import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { Head, router } from "@inertiajs/react";
import {
    CheckCircle2,
    ExternalLink,
    GripVertical,
    Images,
    Layers,
    Link2,
    Pencil,
    Search,
    Settings2,
    Sparkles,
    Timer,
    Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CreateButton } from "@/components/dashboard";
import { LucideIconByName } from "@/components/lucide-icon-picker";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { SlideSheet } from "./slide-sheet";
import { SliderSheet } from "./slider-sheet";
import type {
    SlideItem,
    SlideProjectOption,
    SlidePropertyOption,
    SliderFilters,
    SliderItem,
    SliderStats,
} from "./types";

interface Props {
    sliders: SliderItem[];
    properties: SlidePropertyOption[];
    projects: SlideProjectOption[];
    stats: SliderStats;
    filters: SliderFilters;
    can: {
        manage: boolean;
    };
}

export default function SlidersIndex({
    sliders,
    properties,
    projects,
    stats,
    filters,
    can,
}: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [selectedStatus, setSelectedStatus] = useState(filters.status || "all");

    // Local slide order state per slider for smooth optimistic DnD
    const [orderedSlidesBySlider, setOrderedSlidesBySlider] = useState<Record<number, SlideItem[]>>(
        {},
    );

    useEffect(() => {
        const nextMap: Record<number, SlideItem[]> = {};
        for (const slider of sliders) {
            nextMap[slider.id] = slider.slides;
        }
        setOrderedSlidesBySlider(nextMap);
    }, [sliders]);

    // Slider Sheet state
    const [isSliderSheetOpen, setIsSliderSheetOpen] = useState(false);
    const [editingSlider, setEditingSlider] = useState<SliderItem | null>(null);

    // Slide Sheet state
    const [isSlideSheetOpen, setIsSlideSheetOpen] = useState(false);
    const [targetSliderForSlide, setTargetSliderForSlide] = useState<SliderItem | null>(null);
    const [editingSlide, setEditingSlide] = useState<SlideItem | null>(null);

    // Delete dialogs
    const [sliderToDelete, setSliderToDelete] = useState<SliderItem | null>(null);
    const [slideToDelete, setSlideToDelete] = useState<{
        slider: SliderItem;
        slide: SlideItem;
    } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [togglingKey, setTogglingKey] = useState<string | null>(null);

    const filteredSliders = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return sliders.filter((slider) => {
            const matchesSearch =
                q === "" ||
                slider.name.toLowerCase().includes(q) ||
                slider.slug.toLowerCase().includes(q) ||
                slider.slides.some((s) => s.title.toLowerCase().includes(q));

            const matchesStatus =
                selectedStatus === "all" ||
                (selectedStatus === "active" && slider.is_active) ||
                (selectedStatus === "inactive" && !slider.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [sliders, searchQuery, selectedStatus]);

    const openCreateSlider = () => {
        setEditingSlider(null);
        setIsSliderSheetOpen(true);
    };

    const openEditSlider = (slider: SliderItem) => {
        setEditingSlider(slider);
        setIsSliderSheetOpen(true);
    };

    const openCreateSlide = (slider: SliderItem) => {
        setTargetSliderForSlide(slider);
        setEditingSlide(null);
        setIsSlideSheetOpen(true);
    };

    const openEditSlide = (slider: SliderItem, slide: SlideItem) => {
        setTargetSliderForSlide(slider);
        setEditingSlide(slide);
        setIsSlideSheetOpen(true);
    };

    const handleToggleSliderStatus = (slider: SliderItem) => {
        if (!can.manage) {
            return;
        }

        const key = `slider-${slider.id}`;
        setTogglingKey(key);

        router.patch(
            `/dashboard/sliders/${slider.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        slider.is_active
                            ? `Slider "${slider.name}" desactivado.`
                            : `Slider "${slider.name}" activado.`,
                    );
                },
                onError: () => {
                    toast.error("No se pudo actualizar el estado del slider.");
                },
                onFinish: () => setTogglingKey(null),
            },
        );
    };

    const handleToggleSlideStatus = (slider: SliderItem, slide: SlideItem) => {
        if (!can.manage) {
            return;
        }

        const key = `slide-${slide.id}`;
        setTogglingKey(key);

        router.patch(
            `/dashboard/sliders/${slider.id}/slides/${slide.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        slide.is_active
                            ? "Diapositiva ocultada correctamente."
                            : "Diapositiva activada correctamente.",
                    );
                },
                onError: () => {
                    toast.error("No se pudo actualizar el estado de la diapositiva.");
                },
                onFinish: () => setTogglingKey(null),
            },
        );
    };

    const handleSlideDragEnd = (slider: SliderItem, result: DropResult) => {
        if (!can.manage || !result.destination) {
            return;
        }

        if (result.destination.index === result.source.index) {
            return;
        }

        const currentSlides = [...(orderedSlidesBySlider[slider.id] ?? slider.slides)];
        const [moved] = currentSlides.splice(result.source.index, 1);
        currentSlides.splice(result.destination.index, 0, moved);

        setOrderedSlidesBySlider((prev) => ({
            ...prev,
            [slider.id]: currentSlides,
        }));

        router.patch(
            `/dashboard/sliders/${slider.id}/slides/reorder`,
            {
                slide_ids: currentSlides.map((s) => s.id),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Orden de diapositivas actualizado.");
                },
                onError: () => {
                    setOrderedSlidesBySlider((prev) => ({
                        ...prev,
                        [slider.id]: slider.slides,
                    }));
                    toast.error("No se pudo guardar el nuevo orden.");
                },
            },
        );
    };

    const confirmDeleteSlider = () => {
        if (!sliderToDelete) {
            return;
        }

        setIsDeleting(true);
        router.delete(`/dashboard/sliders/${sliderToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Slider eliminado correctamente.");
                setSliderToDelete(null);
            },
            onError: () => {
                toast.error("No se pudo eliminar el slider.");
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    const confirmDeleteSlide = () => {
        if (!slideToDelete) {
            return;
        }

        setIsDeleting(true);
        router.delete(
            `/dashboard/sliders/${slideToDelete.slider.id}/slides/${slideToDelete.slide.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Diapositiva eliminada correctamente.");
                    setSlideToDelete(null);
                },
                onError: () => {
                    toast.error("No se pudo eliminar la diapositiva.");
                },
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    return (
        <>
            <Head title="Sliders y Portada - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            SLIDERS Y PORTADA
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            PERSONALIZA EL CARRUSEL HERO DE LA PÁGINA PRINCIPAL Y SUS DIAPOSITIVAS
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            asChild
                            variant="outline"
                            className="h-10 rounded-xl border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-white/10"
                        >
                            <a href="/" target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="mr-2 size-4" />
                                Ver Portada Pública
                            </a>
                        </Button>

                        {can.manage && (
                            <CreateButton label="Nuevo Slider" onClick={openCreateSlider} />
                        )}
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-[#0b1a30] dark:bg-slate-800 dark:text-sky-400">
                            <Layers className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Sliders Totales
                            </span>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {stats.total_sliders}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Sliders Activos
                            </span>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {stats.active_sliders}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <Images className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Diapositivas Activas
                            </span>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {stats.active_slides}{" "}
                                <span className="text-xs font-semibold text-slate-400">
                                    / {stats.total_slides}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                            <Sparkles className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Sección Hero
                            </span>
                            <div className="text-lg font-black text-slate-900 dark:text-white">
                                {stats.hero_active ? "Publicado" : "Desactivado"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Bar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar slider por nombre, slug o título de diapositiva..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-800 outline-none transition-colors focus:border-[#0b1a30] focus:bg-white dark:border-white/10 dark:bg-slate-900/50 dark:text-white dark:focus:border-sky-400"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        {[
                            { value: "all", label: "Todos" },
                            { value: "active", label: "Activos" },
                            { value: "inactive", label: "Inactivos" },
                        ].map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setSelectedStatus(option.value)}
                                className={`h-9 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                                    selectedStatus === option.value
                                        ? "bg-[#0b1a30] text-white dark:bg-sky-500 dark:text-slate-950"
                                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300"
                                }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sliders List */}
                {filteredSliders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/10 dark:bg-[#0d1627]">
                        <Images className="size-10 text-slate-400" />
                        <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                            No se encontraron sliders
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Prueba ajustando los filtros o crea un nuevo slider para tu sitio.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredSliders.map((slider) => {
                            const slides = orderedSlidesBySlider[slider.id] ?? slider.slides;
                            const isHero = slider.slug === "hero";

                            return (
                                <section
                                    key={slider.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]"
                                >
                                    {/* Slider Card Header */}
                                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-white/10">
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                                                    {slider.name}
                                                </h2>
                                                <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                                                    {slider.slug}
                                                </span>
                                                {isHero && (
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                                        <Sparkles className="size-3" />
                                                        Hero Homepage
                                                    </span>
                                                )}
                                            </div>

                                            {slider.description && (
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {slider.description}
                                                </p>
                                            )}

                                            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 dark:border-white/10">
                                                    <Timer className="size-3" />
                                                    {slider.autoplay
                                                        ? `Autoplay (${(slider.autoplay_interval_ms / 1000).toFixed(1)}s)`
                                                        : "Autoplay desactivado"}
                                                </span>
                                                <span className="rounded-md border border-slate-200 px-2 py-0.5 dark:border-white/10">
                                                    Flechas: {slider.show_arrows ? "Sí" : "No"}
                                                </span>
                                                <span className="rounded-md border border-slate-200 px-2 py-0.5 dark:border-white/10">
                                                    Indicadores:{" "}
                                                    {slider.show_indicators ? "Sí" : "No"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2.5">
                                            {can.manage && (
                                                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 px-3 py-1.5 dark:border-white/10">
                                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                                        {slider.is_active ? "Activo" : "Inactivo"}
                                                    </span>
                                                    <Switch
                                                        checked={slider.is_active}
                                                        disabled={
                                                            togglingKey === `slider-${slider.id}`
                                                        }
                                                        onCheckedChange={() =>
                                                            handleToggleSliderStatus(slider)
                                                        }
                                                    />
                                                </div>
                                            )}

                                            {can.manage && (
                                                <>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openEditSlider(slider)}
                                                        className="h-9 rounded-xl text-xs font-bold"
                                                    >
                                                        <Settings2 className="mr-1.5 size-3.5" />
                                                        Configurar
                                                    </Button>

                                                    <CreateButton
                                                        size="sm"
                                                        label="Agregar Diapositiva"
                                                        onClick={() => openCreateSlide(slider)}
                                                    />

                                                    {!isHero && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                setSliderToDelete(slider)
                                                            }
                                                            aria-label={`Eliminar slider ${slider.name}`}
                                                            className="size-9 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Slides List (Drag & Drop) */}
                                    <div className="p-5 sm:p-6">
                                        {slides.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-white/10 dark:bg-slate-900/30">
                                                <Images className="size-8 text-slate-400" />
                                                <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                                    Este slider aún no tiene diapositivas.
                                                </p>
                                                {can.manage && (
                                                    <CreateButton
                                                        tone="outline"
                                                        size="sm"
                                                        label="Agregar primera diapositiva"
                                                        onClick={() => openCreateSlide(slider)}
                                                        className="mt-3"
                                                    />
                                                )}
                                            </div>
                                        ) : (
                                            <DragDropContext
                                                onDragEnd={(result) =>
                                                    handleSlideDragEnd(slider, result)
                                                }
                                            >
                                                <Droppable droppableId={`slider-${slider.id}`}>
                                                    {(provided) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.droppableProps}
                                                            className="space-y-3"
                                                        >
                                                            {slides.map((slide, index) => (
                                                                <Draggable
                                                                    key={slide.id}
                                                                    draggableId={`slide-${slide.id}`}
                                                                    index={index}
                                                                    isDragDisabled={!can.manage}
                                                                >
                                                                    {(dragProvided, snapshot) => (
                                                                        <div
                                                                            ref={
                                                                                dragProvided.innerRef
                                                                            }
                                                                            {...dragProvided.draggableProps}
                                                                            className={`flex flex-col gap-4 rounded-xl border p-3.5 transition-shadow sm:flex-row sm:items-center ${
                                                                                snapshot.isDragging
                                                                                    ? "border-[#0b1a30] bg-white shadow-lg dark:border-sky-400 dark:bg-[#131f37]"
                                                                                    : "border-slate-200/80 bg-slate-50/50 dark:border-white/10 dark:bg-slate-900/30"
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center gap-3">
                                                                                {can.manage && (
                                                                                    <div
                                                                                        {...dragProvided.dragHandleProps}
                                                                                        className="cursor-grab text-slate-400 hover:text-slate-700 active:cursor-grabbing dark:hover:text-white"
                                                                                        title="Arrastrar para reordenar"
                                                                                    >
                                                                                        <GripVertical className="size-4" />
                                                                                    </div>
                                                                                )}

                                                                                <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-900 dark:border-white/10">
                                                                                    <img
                                                                                        src={
                                                                                            slide.image_url
                                                                                        }
                                                                                        alt={
                                                                                            slide.title
                                                                                        }
                                                                                        className="size-full object-cover"
                                                                                    />
                                                                                    <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                                                        #{index + 1}
                                                                                    </span>
                                                                                </div>
                                                                            </div>

                                                                            <div className="min-w-0 flex-1 space-y-1">
                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    {slide.badge_text && (
                                                                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-sky-300">
                                                                                            {slide.badge_icon ? (
                                                                                                <LucideIconByName
                                                                                                    name={
                                                                                                        slide.badge_icon
                                                                                                    }
                                                                                                    className="size-3 text-sky-500"
                                                                                                />
                                                                                            ) : (
                                                                                                <span className="size-1.5 bg-sky-500" />
                                                                                            )}
                                                                                            <span>
                                                                                                {
                                                                                                    slide.badge_text
                                                                                                }
                                                                                            </span>
                                                                                        </span>
                                                                                    )}
                                                                                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                                                        {
                                                                                            slide.title
                                                                                        }
                                                                                    </h3>
                                                                                    {!slide.is_active && (
                                                                                        <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                                                                            Oculta
                                                                                        </span>
                                                                                    )}
                                                                                </div>

                                                                                {slide.description ? (
                                                                                    <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                                                                                        {
                                                                                            slide.description
                                                                                        }
                                                                                    </p>
                                                                                ) : (
                                                                                    <p className="text-[11px] italic text-slate-400">
                                                                                        Sin
                                                                                        descripción
                                                                                        (no se
                                                                                        mostrará en
                                                                                        el slide)
                                                                                    </p>
                                                                                )}

                                                                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                                                                    {slide.button_label &&
                                                                                    (slide.button_action ||
                                                                                        slide.button_target_label) ? (
                                                                                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300">
                                                                                            <Link2 className="size-3" />
                                                                                            <span>
                                                                                                {
                                                                                                    slide.button_label
                                                                                                }
                                                                                            </span>
                                                                                            <span className="text-sky-600/80 dark:text-sky-400/80">
                                                                                                ·{" "}
                                                                                                {slide.button_action_type_label ||
                                                                                                    "Enlace"}
                                                                                                :{" "}
                                                                                                {slide.button_target_label ||
                                                                                                    slide.button_action}
                                                                                            </span>
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="text-[11px] italic text-slate-400">
                                                                                            Sin
                                                                                            botón de
                                                                                            acción
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                            </div>

                                                                            {can.manage && (
                                                                                <div className="flex items-center justify-end gap-2">
                                                                                    <Switch
                                                                                        checked={
                                                                                            slide.is_active
                                                                                        }
                                                                                        disabled={
                                                                                            togglingKey ===
                                                                                            `slide-${slide.id}`
                                                                                        }
                                                                                        onCheckedChange={() =>
                                                                                            handleToggleSlideStatus(
                                                                                                slider,
                                                                                                slide,
                                                                                            )
                                                                                        }
                                                                                        aria-label={`Activar o desactivar ${slide.title}`}
                                                                                    />

                                                                                    <Button
                                                                                        type="button"
                                                                                        variant="outline"
                                                                                        size="icon"
                                                                                        onClick={() =>
                                                                                            openEditSlide(
                                                                                                slider,
                                                                                                slide,
                                                                                            )
                                                                                        }
                                                                                        aria-label={`Editar ${slide.title}`}
                                                                                        className="size-8 rounded-lg"
                                                                                    >
                                                                                        <Pencil className="size-3.5" />
                                                                                    </Button>

                                                                                    <Button
                                                                                        type="button"
                                                                                        variant="ghost"
                                                                                        size="icon"
                                                                                        onClick={() =>
                                                                                            setSlideToDelete(
                                                                                                {
                                                                                                    slider,
                                                                                                    slide,
                                                                                                },
                                                                                            )
                                                                                        }
                                                                                        aria-label={`Eliminar ${slide.title}`}
                                                                                        className="size-8 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                                                                                    >
                                                                                        <Trash2 className="size-3.5" />
                                                                                    </Button>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </Draggable>
                                                            ))}
                                                            {provided.placeholder}
                                                        </div>
                                                    )}
                                                </Droppable>
                                            </DragDropContext>
                                        )}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Sheets */}
            <SliderSheet
                isOpen={isSliderSheetOpen}
                onOpenChange={setIsSliderSheetOpen}
                slider={editingSlider}
            />

            <SlideSheet
                isOpen={isSlideSheetOpen}
                onOpenChange={setIsSlideSheetOpen}
                slider={targetSliderForSlide}
                slide={editingSlide}
                properties={properties}
                projects={projects}
            />

            {/* Delete Slider Dialog */}
            <Dialog
                open={Boolean(sliderToDelete)}
                onOpenChange={(open) => !open && setSliderToDelete(null)}
            >
                <DialogContent className="rounded-2xl bg-white dark:bg-[#0d1627]">
                    <DialogHeader>
                        <DialogTitle className="font-black uppercase text-[#0b1a30] dark:text-white">
                            ¿Eliminar Slider?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Se eliminará el slider <strong>{sliderToDelete?.name}</strong> junto con
                            todas sus diapositivas asociadas. Esta acción no se puede deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSliderToDelete(null)}
                            disabled={isDeleting}
                            className="rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteSlider}
                            disabled={isDeleting}
                            className="rounded-xl font-bold"
                        >
                            {isDeleting && <Spinner className="mr-2 size-4" />}
                            Eliminar Slider
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Slide Dialog */}
            <Dialog
                open={Boolean(slideToDelete)}
                onOpenChange={(open) => !open && setSlideToDelete(null)}
            >
                <DialogContent className="rounded-2xl bg-white dark:bg-[#0d1627]">
                    <DialogHeader>
                        <DialogTitle className="font-black uppercase text-[#0b1a30] dark:text-white">
                            ¿Eliminar Diapositiva?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            ¿Confirmas eliminar la diapositiva{" "}
                            <strong>{slideToDelete?.slide.title}</strong>? Esta acción no se puede
                            deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSlideToDelete(null)}
                            disabled={isDeleting}
                            className="rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteSlide}
                            disabled={isDeleting}
                            className="rounded-xl font-bold"
                        >
                            {isDeleting && <Spinner className="mr-2 size-4" />}
                            Eliminar Diapositiva
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
