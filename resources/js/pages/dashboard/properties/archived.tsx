import { Head, Link, router } from "@inertiajs/react";
import {
    AlertTriangle,
    Archive,
    ArrowLeft,
    Building2,
    Eye,
    Info,
    MapPin,
    RotateCcw,
    Search,
    Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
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
import { dashboard } from "@/routes";
import { PropertyDetailSheet } from "./property-detail-sheet";
import { PropertyPrice } from "./property-price";
import { PropertyProjectBadge } from "./property-project-badge";
import type { PropertyItem, PropertyType } from "./types";

interface Props {
    properties: PropertyItem[];
    filters: {
        search: string;
    };
    can: {
        manage: boolean;
    };
}

interface ArchivedPropertiesViewProps extends Props {
    propertyType?: PropertyType;
}

export function ArchivedPropertiesView({
    properties,
    filters,
    can,
    propertyType = "property",
}: ArchivedPropertiesViewProps) {
    const isLocal = propertyType === "local";
    const basePath = isLocal ? "/dashboard/locales" : "/dashboard/propiedades";
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [viewingProperty, setViewingProperty] = useState<PropertyItem | null>(null);
    const [propertyToDelete, setPropertyToDelete] = useState<PropertyItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [restoringId, setRestoringId] = useState<number | null>(null);

    const handleRestore = (property: PropertyItem) => {
        if (!can.manage || restoringId === property.id) {
            return;
        }

        setRestoringId(property.id);
        router.post(
            `${basePath}/${property.id}/restaurar`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        isLocal
                            ? "Local restaurado exitosamente."
                            : "Propiedad restaurada exitosamente.",
                    );
                },
                onFinish: () => {
                    setRestoringId(null);
                },
            },
        );
    };

    const confirmPermanentDelete = () => {
        if (!propertyToDelete) {
            return;
        }

        setIsDeleting(true);
        router.delete(`${basePath}/${propertyToDelete.id}/forzar-eliminacion`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isLocal
                        ? "Local eliminado permanentemente."
                        : "Propiedad eliminada permanentemente.",
                );
            },
            onFinish: () => {
                setIsDeleting(false);
                setPropertyToDelete(null);
            },
        });
    };

    const filteredProperties = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) {
            return properties;
        }

        return properties.filter((property) => property.name.toLowerCase().includes(query));
    }, [properties, searchQuery]);

    return (
        <>
            <Head
                title={
                    isLocal
                        ? "Locales Archivados - Ruvar Bienes Raíces"
                        : "Propiedades Archivadas - Ruvar Bienes Raíces"
                }
            />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isLocal ? "LOCALES ARCHIVADOS" : "PROPIEDADES ARCHIVADAS"}
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            {isLocal
                                ? "RESTAURA LOCALES AL CATÁLOGO O ELIMÍNALOS PERMANENTEMENTE"
                                : "RESTAURA PROPIEDADES AL CATÁLOGO O ELIMÍNALAS PERMANENTEMENTE"}
                        </p>
                    </div>

                    <Link
                        href={basePath}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft className="size-4" />
                        <span>{isLocal ? "Volver a Locales" : "Volver a Propiedades"}</span>
                    </Link>
                </div>

                {/* Info Banner */}
                <div className="flex items-center gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/80 p-4 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-200">
                    <Info className="size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>
                        {isLocal
                            ? "Los locales archivados se conservan con sus imágenes e historial mediante archivo seguro. Puedes restaurarlos en cualquier momento o eliminarlos de forma definitiva."
                            : "Las propiedades archivadas se conservan con sus imágenes e historial mediante archivo seguro. Puedes restaurarlas en cualquier momento o eliminarlas de forma definitiva."}
                    </span>
                </div>

                {/* Search Filter */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={
                                isLocal
                                    ? "Buscar local archivado por nombre..."
                                    : "Buscar propiedad archivada por nombre..."
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                        />
                    </div>
                </div>

                {/* Archived Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-900/40">
                                    <th className="py-4 pl-6 pr-3">IMAGEN</th>
                                    <th className="px-4 py-4">{isLocal ? "LOCAL" : "PROPIEDAD"}</th>
                                    <th className="px-4 py-4">PROYECTO</th>
                                    <th className="px-4 py-4">TIPO</th>
                                    <th className="px-4 py-4">PRECIO</th>
                                    <th className="px-4 py-4">{isLocal ? "ARCHIVADO" : "ARCHIVADA"}</th>
                                    <th className="py-4 pl-4 pr-6 text-right">ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm dark:divide-white/5">
                                {filteredProperties.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-12 text-center text-slate-400"
                                        >
                                            <div className="flex flex-col items-center gap-2">
                                                <Archive className="size-6 text-slate-300" />
                                                <span>
                                                    {isLocal
                                                        ? "No hay locales archivados."
                                                        : "No hay propiedades archivadas."}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProperties.map((property) => (
                                        <tr
                                            key={property.id}
                                            className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="py-4 pl-6 pr-3">
                                                <div className="size-14 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                                                    {property.cover_image_url ? (
                                                        <img
                                                            src={property.cover_image_url}
                                                            alt={property.name}
                                                            className="size-full object-cover opacity-80"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-slate-400">
                                                            <Building2 className="size-5" />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-4 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900 dark:text-white">
                                                        {property.name}
                                                    </span>
                                                    {property.address && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-300">
                                                            <MapPin className="size-3 shrink-0 text-slate-400" />
                                                            <span className="truncate">
                                                                {property.address}
                                                            </span>
                                                        </span>
                                                    )}
                                                    <span className="text-[11px] font-semibold tabular-nums text-slate-400">
                                                        {property.area_v2.toLocaleString("en-US", {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}{" "}
                                                        v² · {property.bedrooms} hab. ·{" "}
                                                        {property.bathrooms} baños
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-4">
                                                <PropertyProjectBadge property={property} />
                                            </td>

                                            <td className="px-4 py-4">
                                                <span
                                                    className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-semibold ${
                                                        property.listing_type === "sale"
                                                            ? "bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-300"
                                                            : "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300"
                                                    }`}
                                                >
                                                    {property.listing_type_label}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <PropertyPrice
                                                    price={property.price}
                                                    currency={property.currency}
                                                    listingType={property.listing_type}
                                                    hasDeal={property.has_deal}
                                                    dealPrice={property.deal_price}
                                                />
                                            </td>

                                            <td className="px-4 py-4 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                                                {property.deleted_at || "Archivada"}
                                            </td>

                                            <td className="py-4 pl-4 pr-6 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setViewingProperty(property)}
                                                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                                        title="Ver detalles"
                                                    >
                                                        <Eye className="size-4" />
                                                    </button>

                                                    {can.manage && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                disabled={
                                                                    restoringId === property.id
                                                                }
                                                                onClick={() =>
                                                                    handleRestore(property)
                                                                }
                                                                className="rounded-lg border-slate-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-slate-700 dark:text-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
                                                            >
                                                                {restoringId === property.id ? (
                                                                    <Spinner className="mr-1.5" />
                                                                ) : (
                                                                    <RotateCcw className="mr-1.5 size-3.5" />
                                                                )}
                                                                Restaurar
                                                            </Button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPropertyToDelete(property)
                                                                }
                                                                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
                                                                title="Eliminar permanentemente"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Read-only Detail Sheet */}
            <PropertyDetailSheet
                property={viewingProperty}
                onOpenChange={(open) => !open && setViewingProperty(null)}
                canManage={false}
            />

            {/* Shadcn Prompt (Dialog) for Permanent Deletion */}
            <Dialog
                open={Boolean(propertyToDelete)}
                onOpenChange={(open) => !open && setPropertyToDelete(null)}
            >
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-md dark:bg-[#0d1627]">
                    <DialogHeader className="space-y-2 text-left">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                            <AlertTriangle className="size-5" />
                        </div>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                            {isLocal
                                ? "¿Eliminar local permanentemente?"
                                : "¿Eliminar propiedad permanentemente?"}
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            Estás a punto de eliminar de forma definitiva{" "}
                            <strong className="text-slate-800 dark:text-slate-200">
                                {propertyToDelete?.name}
                            </strong>
                            . Esta acción eliminará el registro y todas sus imágenes almacenadas y
                            no se puede deshacer.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 flex flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPropertyToDelete(null)}
                            disabled={isDeleting}
                            className="rounded-xl border-slate-200 text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmPermanentDelete}
                            disabled={isDeleting}
                            className="rounded-xl bg-[#dc2626] px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                        >
                            {isDeleting && <Spinner className="mr-2" />}
                            Eliminar Permanentemente
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default function ArchivedPropertiesIndex(props: Props) {
    return <ArchivedPropertiesView {...props} propertyType="property" />;
}

ArchivedPropertiesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "PROPIEDADES",
            href: "/dashboard/propiedades",
        },
        {
            title: "ARCHIVADAS",
            href: "/dashboard/propiedades/archivadas",
        },
    ],
};
