import { FolderKanban, MapPin, Sparkles, Tag } from "lucide-react";
import React from "react";
import { ImageGalleryField } from "@/components/image-gallery-field";
import { TagListEditor } from "@/components/tag-list-editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { PropertyItem } from "../properties/types";
import { PropertyAssignmentPicker } from "./property-assignment-picker";
import { type GalleryItem, PROJECT_AMENITY_SUGGESTIONS, type ProjectFormData } from "./types";

interface ProjectFormProps {
    formId: string;
    projectId: number | null;
    data: ProjectFormData;
    setData: <K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) => void;
    errors: Partial<Record<string, string>>;
    galleryItems: GalleryItem[];
    coverUid: string;
    onAddFiles: (files: FileList | null) => void;
    onReorderGallery: (startIndex: number, endIndex: number) => void;
    onSelectCover: (uid: string) => void;
    onRemoveGalleryItem: (uid: string) => void;
    availableProperties: PropertyItem[];
    canManageProperties: boolean;
    onOpenNewPropertySheet: () => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function ProjectForm({
    formId,
    projectId,
    data,
    setData,
    errors,
    galleryItems,
    coverUid,
    onAddFiles,
    onReorderGallery,
    onSelectCover,
    onRemoveGalleryItem,
    availableProperties,
    canManageProperties,
    onOpenNewPropertySheet,
    onSubmit,
}: ProjectFormProps) {
    const togglePropertySelection = (propertyId: number) => {
        const exists = data.property_ids.includes(propertyId);
        if (exists) {
            setData(
                "property_ids",
                data.property_ids.filter((id) => id !== propertyId),
            );
        } else {
            setData("property_ids", [...data.property_ids, propertyId]);
        }
    };

    return (
        <form id={formId} onSubmit={onSubmit} className="space-y-7 pt-2">
            {/* Sección 1: Información General */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FolderKanban className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Información General del Proyecto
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
                            {data.is_active ? "Proyecto Activo" : "Proyecto Inactivo"}
                        </span>
                        <Switch
                            checked={data.is_active}
                            onCheckedChange={(checked) => setData("is_active", checked)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="project-name"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Nombre del Proyecto *
                        </Label>
                        <Input
                            id="project-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            placeholder="Ej. Residencial Altos de Las Lomas"
                            required
                            className="rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.name && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="project-location"
                            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            <MapPin className="size-3.5 text-slate-400" />
                            <span>Ubicación *</span>
                        </Label>
                        <Input
                            id="project-location"
                            type="text"
                            value={data.location}
                            onChange={(e) => setData("location", e.target.value)}
                            placeholder="Ej. Lomas del Guijarro, Tegucigalpa"
                            required
                            className="rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.location && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.location}
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label
                        htmlFor="project-description"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                        Descripción
                    </Label>
                    <textarea
                        id="project-description"
                        rows={3}
                        value={data.description}
                        onChange={(e) => setData("description", e.target.value)}
                        placeholder="Describe el concepto arquitectónico, entorno y propuesta de valor del proyecto..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    {errors.description && (
                        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                            {errors.description}
                        </p>
                    )}
                </div>
            </section>

            {/* Sección 2: Galería de Imágenes */}
            <ImageGalleryField
                items={galleryItems}
                coverUid={coverUid}
                onAddFiles={onAddFiles}
                onReorder={onReorderGallery}
                onSelectCover={onSelectCover}
                onRemove={onRemoveGalleryItem}
                title="Galería de Imágenes del Proyecto"
                dropzoneLabel="Haz clic para subir imágenes del proyecto"
                droppableId="project-gallery"
                error={errors.images || errors["images.0"]}
            />

            {/* Sección 3: Amenidades Personalizadas */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Amenidades Personalizadas
                        </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        <Tag className="size-3" />
                        Ícono Lucide opcional por elemento
                    </span>
                </div>

                <TagListEditor
                    items={data.amenities}
                    onChange={(items) => setData("amenities", items)}
                    context="amenity"
                    placeholder="Ej. Casa Club, Seguridad 24/7, Cancha de pádel..."
                    suggestions={PROJECT_AMENITY_SUGGESTIONS}
                    addButtonLabel="Agregar"
                    emptyMessage="Aún no has agregado amenidades. Escribe una o selecciona de las sugerencias."
                    error={errors.amenities}
                />
            </section>

            {/* Sección 4: Asignar Propiedades Existentes o Crear Nuevas */}
            <section className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <PropertyAssignmentPicker
                    projectId={projectId}
                    selectedPropertyIds={data.property_ids}
                    onToggleProperty={togglePropertySelection}
                    availableProperties={availableProperties}
                    canManageProperties={canManageProperties}
                    onOpenNewPropertySheet={onOpenNewPropertySheet}
                />
            </section>
        </form>
    );
}
