import { SlidersHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import InputError from "@/components/input-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { SliderFormData } from "./types";

interface SliderFormProps {
    formId: string;
    data: SliderFormData;
    errors: Partial<Record<keyof SliderFormData, string>>;
    isHeroSlider: boolean;
    onChange: <K extends keyof SliderFormData>(field: K, value: SliderFormData[K]) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function SliderForm({
    formId,
    data,
    errors,
    isHeroSlider,
    onChange,
    onSubmit,
}: SliderFormProps) {
    return (
        <form id={formId} noValidate onSubmit={onSubmit} className="space-y-5">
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
                            onCheckedChange={(checked) => onChange("is_active", checked)}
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
                        onChange={(e) => onChange("name", e.target.value)}
                        placeholder="Ej. Hero Principal"
                        aria-invalid={Boolean(errors.name)}
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="slider-slug" className="text-xs font-bold">
                        Identificador (Slug) *
                    </Label>
                    <Input
                        id="slider-slug"
                        value={data.slug}
                        disabled={isHeroSlider}
                        onChange={(e) => onChange("slug", e.target.value)}
                        placeholder="Ej. hero"
                        aria-invalid={Boolean(errors.slug)}
                    />
                    {isHeroSlider ? (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            El slug <code>hero</code> está reservado para la sección principal de la
                            página de inicio.
                        </p>
                    ) : (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Minúsculas, números y guiones (ej. <code>proyectos-destacados</code>).
                        </p>
                    )}
                    <InputError message={errors.slug} />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="slider-description" className="text-xs font-bold">
                        Descripción Interna (Opcional)
                    </Label>
                    <textarea
                        id="slider-description"
                        rows={3}
                        value={data.description}
                        onChange={(e) => onChange("description", e.target.value)}
                        placeholder="Describe dónde se utiliza este slider..."
                        aria-invalid={Boolean(errors.description)}
                        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                    />
                    <InputError message={errors.description} />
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
                        onCheckedChange={(checked) => onChange("autoplay", checked)}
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
                        aria-invalid={Boolean(errors.autoplay_interval_ms)}
                        onChange={(e) =>
                            onChange(
                                "autoplay_interval_ms",
                                Number.parseInt(e.target.value || "6000", 10),
                            )
                        }
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Equivalente a {(data.autoplay_interval_ms / 1000).toFixed(1)} segundos por
                        diapositiva (entre 2,000 y 30,000 ms).
                    </p>
                    <InputError message={errors.autoplay_interval_ms} />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-[#0d1627]">
                        <span className="text-xs font-bold text-slate-800 dark:text-white">
                            Mostrar flechas
                        </span>
                        <Switch
                            checked={data.show_arrows}
                            onCheckedChange={(checked) => onChange("show_arrows", checked)}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-[#0d1627]">
                        <span className="text-xs font-bold text-slate-800 dark:text-white">
                            Mostrar indicadores
                        </span>
                        <Switch
                            checked={data.show_indicators}
                            onCheckedChange={(checked) => onChange("show_indicators", checked)}
                        />
                    </div>
                </div>
            </section>
        </form>
    );
}
