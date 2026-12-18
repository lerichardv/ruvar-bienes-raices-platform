import { Link } from "@inertiajs/react";
import {
    Building2,
    FolderKanban,
    ImagePlus,
    Link2,
    MessageCircle,
    Search,
    Sparkles,
} from "lucide-react";
import React from "react";
import InputError from "@/components/input-error";
import { LucideIconByName, LucideIconPicker } from "@/components/lucide-icon-picker";
import { RuvarBadge } from "@/components/public";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { validateImageFileSize } from "@/lib/media-upload";
import { cn } from "@/lib/utils";
import type {
    SlideActionTypeValue,
    SlideFormData,
    SlideProjectOption,
    SlidePropertyOption,
} from "./types";

const ACTION_PRESETS = [
    { label: "Explorar Propiedades", action: "#propiedades" },
    { label: "Conocer Proyectos", action: "#proyectos" },
    { label: "Catálogo de Propiedades", action: "/propiedades" },
    { label: "Catálogo de Proyectos", action: "/proyectos" },
];

const ACTION_TYPES: {
    value: SlideActionTypeValue;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
}[] = [
    { value: "custom", label: "URL / Ruta", icon: Link2 },
    { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
    { value: "property", label: "Propiedad", icon: Building2 },
    { value: "project", label: "Proyecto", icon: FolderKanban },
];

interface SlideFormProps {
    formId: string;
    data: SlideFormData;
    errors: Partial<Record<keyof SlideFormData, string>>;
    isEditing: boolean;
    previewUrl: string | null;
    targetSearch: string;
    onTargetSearchChange: (value: string) => void;
    filteredProperties: SlidePropertyOption[];
    filteredProjects: SlideProjectOption[];
    selectedProperty: SlidePropertyOption | null;
    selectedProject: SlideProjectOption | null;
    hasAnyButtonConfig: boolean;
    configuredPhone: string;
    onChange: <K extends keyof SlideFormData>(field: K, value: SlideFormData[K]) => void;
    onFileChange: (files: FileList | null) => void;
    onActionTypeChange: (nextType: SlideActionTypeValue) => void;
    onClearButton: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function SlideForm({
    formId,
    data,
    errors,
    isEditing,
    previewUrl,
    targetSearch,
    onTargetSearchChange,
    filteredProperties,
    filteredProjects,
    selectedProperty,
    selectedProject,
    hasAnyButtonConfig,
    configuredPhone,
    onChange,
    onFileChange,
    onActionTypeChange,
    onClearButton,
    onSubmit,
}: SlideFormProps) {
    return (
        <form id={formId} noValidate onSubmit={onSubmit} className="space-y-5">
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
                            onCheckedChange={(checked) => onChange("is_active", checked)}
                        />
                    </div>
                </div>

                <label
                    htmlFor="slide-image-input"
                    aria-invalid={Boolean(errors.image)}
                    className={cn(
                        "group relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-900/5 transition-colors hover:border-[#0b1a30] dark:border-white/15 dark:bg-slate-950/60 dark:hover:border-sky-400",
                        errors.image &&
                            "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40",
                    )}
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
                                JPG, PNG o WebP hasta 50 MB. Recomendado 1920×1080px o superior.
                            </p>
                        </div>
                    )}
                    <input
                        id="slide-image-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                const error = validateImageFileSize(file);
                                if (error) {
                                    toast.error(error);
                                    e.target.value = "";
                                    return;
                                }
                            }
                            onFileChange(e.target.files);
                        }}
                    />
                </label>
                <InputError message={errors.image} />
            </section>

            {/* Content */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-[#0b1a30] dark:text-blue-400" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                        Contenido de la Diapositiva
                    </h3>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="slide-badge-text" className="text-xs font-bold">
                            Badge / Etiqueta Superior (Opcional)
                        </Label>
                        {(data.badge_text.trim() || data.badge_icon) && (
                            <button
                                type="button"
                                onClick={() => {
                                    onChange("badge_text", "");
                                    onChange("badge_icon", "");
                                }}
                                className="cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-red-600 dark:text-slate-400"
                            >
                                Ocultar badge
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <LucideIconPicker
                            value={data.badge_icon || null}
                            onChange={(iconName) => onChange("badge_icon", iconName ?? "")}
                            context="amenity"
                        />
                        <Input
                            id="slide-badge-text"
                            value={data.badge_text}
                            onChange={(e) => onChange("badge_text", e.target.value)}
                            placeholder="Ej. RUVAR Bienes Raíces (vacío para ocultar)"
                            maxLength={80}
                            aria-invalid={Boolean(errors.badge_text || errors.badge_icon)}
                        />
                    </div>

                    <InputError message={errors.badge_text || errors.badge_icon} />

                    {data.badge_text.trim() && (
                        <div className="flex items-center gap-2 rounded-xl bg-[#060b16] px-3 py-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                Vista previa:
                            </span>
                            <RuvarBadge tone="dark">
                                {data.badge_icon ? (
                                    <LucideIconByName
                                        name={data.badge_icon}
                                        className="size-3.5 text-sky-400"
                                    />
                                ) : (
                                    <span className="size-1.5 bg-sky-400" />
                                )}
                                <span>{data.badge_text.trim()}</span>
                            </RuvarBadge>
                        </div>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="slide-title" className="text-xs font-bold">
                        Título Principal *
                    </Label>
                    <Input
                        id="slide-title"
                        value={data.title}
                        onChange={(e) => onChange("title", e.target.value)}
                        placeholder="Ej. Arquitectura Residencial de Alto Nivel"
                        aria-invalid={Boolean(errors.title)}
                    />
                    <InputError message={errors.title} />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="slide-description" className="text-xs font-bold">
                        Descripción (Opcional)
                    </Label>
                    <textarea
                        id="slide-description"
                        rows={3}
                        value={data.description}
                        onChange={(e) => onChange("description", e.target.value)}
                        placeholder="Deja este campo vacío si no deseas mostrar texto descriptivo en esta diapositiva."
                        aria-invalid={Boolean(errors.description)}
                        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Si queda vacío, la sección de descripción no se renderizará en la página
                        pública.
                    </p>
                    <InputError message={errors.description} />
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
                    {hasAnyButtonConfig && (
                        <button
                            type="button"
                            onClick={onClearButton}
                            className="text-[11px] font-semibold text-slate-500 underline-offset-2 hover:text-red-500 hover:underline"
                        >
                            Quitar botón
                        </button>
                    )}
                </div>

                {/* Action Type Selector */}
                <div className="space-y-1.5">
                    <Label className="text-xs font-bold">Tipo de Destino</Label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {ACTION_TYPES.map((option) => {
                            const Icon = option.icon;
                            const isSelected = data.button_action_type === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => onActionTypeChange(option.value)}
                                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                                        isSelected
                                            ? "border-[#0b1a30] bg-[#0b1a30] text-white shadow-xs dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950"
                                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-300 dark:hover:bg-white/10"
                                    }`}
                                >
                                    <Icon className="size-3.5 shrink-0" />
                                    <span>{option.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Button Label */}
                <div className="space-y-1.5">
                    <Label htmlFor="slide-btn-label" className="text-xs font-bold">
                        Texto del Botón
                    </Label>
                    <Input
                        id="slide-btn-label"
                        value={data.button_label}
                        onChange={(e) => onChange("button_label", e.target.value)}
                        placeholder="Ej. Explorar Propiedades"
                        aria-invalid={Boolean(errors.button_label)}
                    />
                    <InputError message={errors.button_label} />
                </div>

                {/* Mode 1: Custom URL / Path / Anchor */}
                {data.button_action_type === "custom" && (
                    <div className="space-y-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="slide-btn-action" className="text-xs font-bold">
                                URL Personalizada o Ancla
                            </Label>
                            <Input
                                id="slide-btn-action"
                                value={data.button_action}
                                onChange={(e) => onChange("button_action", e.target.value)}
                                placeholder="#propiedades, /proyectos o https://..."
                                aria-invalid={Boolean(errors.button_action)}
                            />
                            <InputError message={errors.button_action} />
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
                                            onChange("button_label", preset.label);
                                        }
                                        onChange("button_action", preset.action);
                                    }}
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-white/10"
                                >
                                    {preset.label} ({preset.action})
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Mode 2: WhatsApp */}
                {data.button_action_type === "whatsapp" && (
                    <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-500/20 dark:bg-emerald-950/20">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                                Número configurado:{" "}
                                <strong className="font-mono">
                                    {configuredPhone || "Sin configurar"}
                                </strong>
                            </span>
                            <Link
                                href="/dashboard/configuracion"
                                className="text-[11px] font-bold text-sky-600 hover:underline dark:text-sky-400"
                            >
                                Editar teléfono en Configuración →
                            </Link>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="slide-whatsapp-msg" className="text-xs font-bold">
                                Mensaje Predefinido de WhatsApp (Opcional)
                            </Label>
                            <textarea
                                id="slide-whatsapp-msg"
                                rows={2}
                                value={data.button_whatsapp_message}
                                onChange={(e) =>
                                    onChange("button_whatsapp_message", e.target.value)
                                }
                                placeholder="Hola, me gustaría recibir asesoría sobre las propiedades y proyectos de RUVAR."
                                aria-invalid={Boolean(errors.button_whatsapp_message)}
                                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                            />
                            <InputError message={errors.button_whatsapp_message} />
                        </div>
                    </div>
                )}

                {/* Mode 3: Linked Property */}
                {data.button_action_type === "property" && (
                    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={targetSearch}
                                onChange={(e) => onTargetSearchChange(e.target.value)}
                                placeholder="Filtrar propiedades activas..."
                                className="h-9 pl-9 text-xs"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="slide-property-select" className="text-xs font-bold">
                                Seleccionar Propiedad
                            </Label>
                            <select
                                id="slide-property-select"
                                value={data.button_property_id}
                                onChange={(e) => onChange("button_property_id", e.target.value)}
                                aria-invalid={Boolean(errors.button_property_id)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                            >
                                <option value="">Selecciona una propiedad...</option>
                                {filteredProperties.map((prop) => (
                                    <option key={prop.id} value={String(prop.id)}>
                                        {prop.name} ({prop.listing_type_label})
                                    </option>
                                ))}
                            </select>
                            {selectedProperty && (
                                <p className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                                    Destino: /propiedades/{selectedProperty.slug}
                                </p>
                            )}
                            <InputError message={errors.button_property_id} />
                        </div>
                    </div>
                )}

                {/* Mode 4: Linked Project */}
                {data.button_action_type === "project" && (
                    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={targetSearch}
                                onChange={(e) => onTargetSearchChange(e.target.value)}
                                placeholder="Filtrar proyectos activos..."
                                className="h-9 pl-9 text-xs"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="slide-project-select" className="text-xs font-bold">
                                Seleccionar Proyecto
                            </Label>
                            <select
                                id="slide-project-select"
                                value={data.button_project_id}
                                onChange={(e) => onChange("button_project_id", e.target.value)}
                                aria-invalid={Boolean(errors.button_project_id)}
                                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                            >
                                <option value="">Selecciona un proyecto...</option>
                                {filteredProjects.map((proj) => (
                                    <option key={proj.id} value={String(proj.id)}>
                                        {proj.name} — {proj.location}
                                    </option>
                                ))}
                            </select>
                            {selectedProject && (
                                <p className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                                    Destino: /proyectos/{selectedProject.slug}
                                </p>
                            )}
                            <InputError message={errors.button_project_id} />
                        </div>
                    </div>
                )}

                {data.button_action_type !== "whatsapp" && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0d1627]">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Abrir enlace en una nueva pestaña
                        </span>
                        <Switch
                            checked={data.open_in_new_tab}
                            onCheckedChange={(checked) => onChange("open_in_new_tab", checked)}
                        />
                    </div>
                )}
            </section>
        </form>
    );
}
