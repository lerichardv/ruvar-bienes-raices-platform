import { Building2, FolderKanban, Info, Lock, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PropertyPrice } from "../properties/property-price";
import type { PropertyItem } from "../properties/types";

interface PropertyAssignmentPickerProps {
    projectId: number | null;
    selectedPropertyIds: number[];
    onToggleProperty: (propertyId: number) => void;
    availableProperties: PropertyItem[];
    canManageProperties: boolean;
    onOpenNewPropertySheet: () => void;
    listHeightClass?: string;
}

export function PropertyAssignmentPicker({
    projectId,
    selectedPropertyIds,
    onToggleProperty,
    availableProperties,
    canManageProperties,
    onOpenNewPropertySheet,
    listHeightClass = "max-h-64",
}: PropertyAssignmentPickerProps) {
    const [search, setSearch] = useState("");
    const [scope, setScope] = useState<"all" | "unassigned" | "selected">("all");

    const filteredProperties = useMemo(() => {
        const query = search.trim().toLowerCase();

        const filtered = availableProperties.filter((property) => {
            const matchesQuery =
                query === "" ||
                property.name.toLowerCase().includes(query) ||
                (property.project?.name.toLowerCase().includes(query) ?? false);

            if (!matchesQuery) {
                return false;
            }

            if (scope === "unassigned") {
                return property.project_id === null || property.project_id === projectId;
            }

            if (scope === "selected") {
                return selectedPropertyIds.includes(property.id);
            }

            return true;
        });

        // Order: 0 = current project, 1 = unassigned (available), 2 = assigned to another project (disabled at bottom)
        const rank = (property: PropertyItem): number => {
            if (projectId !== null && property.project_id === projectId) {
                return 0;
            }
            if (property.project_id === null) {
                return 1;
            }
            return 2;
        };

        return [...filtered].sort((a, b) => rank(a) - rank(b));
    }, [availableProperties, search, scope, selectedPropertyIds, projectId]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Propiedades del Proyecto ({selectedPropertyIds.length} seleccionadas)
                        </h3>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Selecciona propiedades existentes del catálogo o crea nuevas propiedades
                        para vincularlas a este proyecto.
                    </p>
                </div>

                {canManageProperties && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onOpenNewPropertySheet}
                        className="rounded-xl border-[#0b1a30]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#0b1a30] shadow-2xs hover:bg-slate-100 dark:border-blue-500/40 dark:bg-slate-800 dark:text-blue-300 dark:hover:bg-slate-700 cursor-pointer"
                    >
                        <Plus className="mr-1.5 size-3.5" />
                        Nueva Propiedad
                    </Button>
                )}
            </div>

            {/* Single-project rule info banner */}
            <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300">
                <Info className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                <span>
                    Cada propiedad puede pertenecer únicamente a un proyecto. Las propiedades que ya
                    están asignadas a otro proyecto aparecen deshabilitadas al final de la lista.
                </span>
            </div>

            {/* Search & quick filter tabs */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar propiedad o proyecto asignado..."
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                    {(
                        [
                            { id: "all", label: "Todas" },
                            { id: "unassigned", label: "Disponibles" },
                            {
                                id: "selected",
                                label: `Seleccionadas (${selectedPropertyIds.length})`,
                            },
                        ] as const
                    ).map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setScope(tab.id)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                scope === tab.id
                                    ? "bg-[#0b1a30] text-white dark:bg-blue-600"
                                    : "text-slate-500 hover:text-slate-900 dark:text-slate-300"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {filteredProperties.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white/70 p-6 text-center text-xs text-slate-400 dark:border-white/10 dark:bg-slate-900/40">
                    No hay propiedades disponibles que coincidan con el filtro.
                </div>
            ) : (
                <div className={`${listHeightClass} space-y-2 overflow-y-auto pr-1`}>
                    {filteredProperties.map((property) => {
                        const isInCurrentProject =
                            projectId !== null && property.project_id === projectId;
                        const belongsToOtherProject =
                            property.project_id !== null && property.project_id !== projectId;
                        const isChecked =
                            !belongsToOtherProject && selectedPropertyIds.includes(property.id);

                        return (
                            <label
                                key={property.id}
                                className={`flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${
                                    belongsToOtherProject
                                        ? "cursor-not-allowed border-slate-200/70 bg-slate-100/70 opacity-65 dark:border-slate-800 dark:bg-slate-900/50"
                                        : isChecked
                                          ? "cursor-pointer border-[#0b1a30]/40 bg-white shadow-2xs ring-1 ring-[#0b1a30]/10 dark:border-blue-500/50 dark:bg-slate-800"
                                          : "cursor-pointer border-slate-200/80 bg-white/80 hover:bg-white dark:border-slate-700/80 dark:bg-slate-800/60"
                                }`}
                            >
                                <Checkbox
                                    checked={isChecked}
                                    disabled={belongsToOtherProject}
                                    onCheckedChange={() => {
                                        if (!belongsToOtherProject) {
                                            onToggleProperty(property.id);
                                        }
                                    }}
                                />

                                <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                                    {property.cover_image_url ? (
                                        <img
                                            src={property.cover_image_url}
                                            alt={property.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-full items-center justify-center text-slate-400">
                                            <Building2 className="size-4" />
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                            {property.name}
                                        </span>
                                        <span
                                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                                property.listing_type === "sale"
                                                    ? "bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300"
                                                    : "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                                            }`}
                                        >
                                            {property.listing_type_label}
                                        </span>

                                        {isInCurrentProject && (
                                            <span className="inline-flex items-center gap-1 rounded-md bg-[#0b1a30]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0b1a30] dark:bg-blue-950/60 dark:text-blue-300">
                                                <FolderKanban className="size-2.5" />
                                                En este proyecto
                                            </span>
                                        )}

                                        {belongsToOtherProject && (
                                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                                <Lock className="size-2.5" />
                                                Asignado a:{" "}
                                                {property.project?.name ?? "Otro proyecto"}
                                                {property.project?.is_archived
                                                    ? " (Archivado)"
                                                    : ""}
                                            </span>
                                        )}

                                        {!isInCurrentProject && !belongsToOtherProject && (
                                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                Sin proyecto
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-0.5 text-[11px] text-slate-500">
                                        {property.bedrooms} hab. · {property.bathrooms} baños ·{" "}
                                        {property.area_v2.toLocaleString("en-US")} v²
                                    </div>
                                </div>

                                <div className="shrink-0 text-right">
                                    <PropertyPrice
                                        price={property.price}
                                        currency={property.currency}
                                        listingType={property.listing_type}
                                        hasDeal={property.has_deal}
                                        dealPrice={property.deal_price}
                                    />
                                </div>
                            </label>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
