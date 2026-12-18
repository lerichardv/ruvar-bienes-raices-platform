import { Head, Link, router } from "@inertiajs/react";
import {
    Archive,
    Bath,
    BedDouble,
    Building2,
    Car,
    CheckCircle2,
    ExternalLink,
    Eye,
    Layers,
    MapPin,
    Pencil,
    Search,
    Tag,
    TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CreateButton } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { TablePagination } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { dashboard } from "@/routes";
import { AssignProjectSheet } from "./assign-project-sheet";
import { PropertyDetailSheet } from "./property-detail-sheet";
import { PropertyPrice } from "./property-price";
import { PropertyProjectBadge } from "./property-project-badge";
import { PropertySheet } from "./property-sheet";
import type {
    PropertyFilters,
    PropertyItem,
    PropertyProjectSummary,
    PropertyStats,
    PropertyType,
} from "./types";

interface Props {
    properties: PropertyItem[];
    projects: PropertyProjectSummary[];
    stats: PropertyStats;
    filters: PropertyFilters;
    can: {
        manage: boolean;
    };
}

interface PropertiesManagementViewProps extends Props {
    propertyType?: PropertyType;
}

export function PropertiesManagementView({
    properties,
    projects,
    stats,
    filters,
    can,
    propertyType = "property",
}: PropertiesManagementViewProps) {
    const isLocal = propertyType === "local";
    const basePath = isLocal ? "/dashboard/locales" : "/dashboard/propiedades";
    const archivedPath = isLocal ? "/dashboard/locales/archivados" : "/dashboard/propiedades/archivadas";
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [selectedType, setSelectedType] = useState(filters.listing_type || "all");
    const [selectedStatus, setSelectedStatus] = useState(filters.status || "all");
    const [selectedCurrency, setSelectedCurrency] = useState(filters.currency || "all");
    const [selectedProject, setSelectedProject] = useState(filters.project_id || "all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Create / Edit Sheet state
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);

    // Assign Project Sheet state
    const [assigningProperty, setAssigningProperty] = useState<PropertyItem | null>(null);

    // Detail Sheet state
    const [viewingProperty, setViewingProperty] = useState<PropertyItem | null>(null);

    // Archive confirmation Dialog prompt state
    const [propertyToArchive, setPropertyToArchive] = useState<PropertyItem | null>(null);
    const [isArchiving, setIsArchiving] = useState(false);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    const openCreateSheet = () => {
        setEditingProperty(null);
        setIsSheetOpen(true);
    };

    const openEditSheet = (property: PropertyItem) => {
        setEditingProperty(property);
        setIsSheetOpen(true);
    };

    const handleToggleStatus = (property: PropertyItem) => {
        if (!can.manage || togglingId === property.id) {
            return;
        }

        setTogglingId(property.id);
        router.patch(
            `${basePath}/${property.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        property.is_active
                            ? isLocal
                                ? "Local marcado como inactivo."
                                : "Propiedad marcada como inactiva."
                            : isLocal
                              ? "Local marcado como activo."
                              : "Propiedad marcada como activa.",
                    );
                },
                onFinish: () => {
                    setTogglingId(null);
                },
            },
        );
    };

    const confirmArchive = () => {
        if (!propertyToArchive) {
            return;
        }

        setIsArchiving(true);
        router.delete(`${basePath}/${propertyToArchive.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isLocal
                        ? "Local archivado correctamente."
                        : "Propiedad archivada correctamente.",
                );
            },
            onFinish: () => {
                setIsArchiving(false);
                setPropertyToArchive(null);
            },
        });
    };

    const filteredProperties = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return properties.filter((property) => {
            const matchesQuery =
                query === "" ||
                property.name.toLowerCase().includes(query) ||
                (property.address?.toLowerCase().includes(query) ?? false) ||
                (property.short_description?.toLowerCase().includes(query) ?? false) ||
                (property.description?.toLowerCase().includes(query) ?? false) ||
                (property.project?.name.toLowerCase().includes(query) ?? false) ||
                (property.deleted_project_name?.toLowerCase().includes(query) ?? false) ||
                property.amenities.some((amenity) => amenity.label.toLowerCase().includes(query));

            const matchesType = selectedType === "all" || property.listing_type === selectedType;

            const matchesStatus =
                selectedStatus === "all" ||
                (selectedStatus === "active" ? property.is_active : !property.is_active);

            const matchesCurrency =
                selectedCurrency === "all" || property.currency === selectedCurrency;

            const matchesProject =
                selectedProject === "all" ||
                (selectedProject === "none"
                    ? property.project_id === null
                    : String(property.project_id) === selectedProject);

            return (
                matchesQuery && matchesType && matchesStatus && matchesCurrency && matchesProject
            );
        });
    }, [properties, searchQuery, selectedType, selectedStatus, selectedCurrency, selectedProject]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedType, selectedStatus, selectedCurrency, selectedProject]);

    const totalPages = Math.max(1, Math.ceil(filteredProperties.length / perPage));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedProperties = useMemo(() => {
        const startIndex = (safePage - 1) * perPage;
        return filteredProperties.slice(startIndex, startIndex + perPage);
    }, [filteredProperties, safePage, perPage]);

    return (
        <>
            <Head title={isLocal ? "Locales - Ruvar Bienes Raíces" : "Propiedades - Ruvar Bienes Raíces"} />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isLocal ? "GESTIÓN DE LOCALES" : "GESTIÓN DE PROPIEDADES"}
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            {isLocal
                                ? "ADMINISTRA LOS LOCALES COMERCIALES EN VENTA Y ALQUILER DE RUVAR"
                                : "ADMINISTRA LOS LISTADOS DE VENTA Y ALQUILER DE BIENES RAÍCES PREMIUM"}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={archivedPath}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <Archive className="size-4 text-slate-500" />
                            <span>{isLocal ? "Archivados" : "Archivadas"}</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                {stats.archived}
                            </span>
                        </Link>

                        {can.manage && (
                            <CreateButton
                                label={isLocal ? "Nuevo Local" : "Nueva Propiedad"}
                                onClick={openCreateSheet}
                            />
                        )}
                    </div>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0b1a30] dark:bg-slate-800 dark:text-white">
                            <Building2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                {isLocal ? "TOTAL LOCALES" : "TOTAL PROPIEDADES"}
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                            <TrendingUp className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                EN VENTA
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.for_sale}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400">
                            <Tag className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                EN ALQUILER
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.for_rent}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                ACTIVAS
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.active}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar propiedad por nombre o amenidad..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                TIPO:
                            </span>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                                <option value="all">Todos</option>
                                <option value="sale">En Venta</option>
                                <option value="rent">En Alquiler</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                ESTADO:
                            </span>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                                <option value="all">Todos</option>
                                <option value="active">Activas</option>
                                <option value="inactive">Inactivas</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                MONEDA:
                            </span>
                            <select
                                value={selectedCurrency}
                                onChange={(e) => setSelectedCurrency(e.target.value)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                                <option value="all">Todas</option>
                                <option value="USD">Dólares ($)</option>
                                <option value="HNL">Lempiras (L)</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                PROYECTO:
                            </span>
                            <select
                                value={selectedProject}
                                onChange={(e) => setSelectedProject(e.target.value)}
                                className="max-w-44 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                                <option value="all">Todos</option>
                                <option value="none">Sin proyecto</option>
                                {projects.map((project) => (
                                    <option key={project.id} value={String(project.id)}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Properties Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-900/40">
                                    <th className="py-4 pl-6 pr-3">IMAGEN</th>
                                    <th className="px-4 py-4">PROPIEDAD</th>
                                    <th className="px-4 py-4">PROYECTO</th>
                                    <th className="px-4 py-4">TIPO</th>
                                    <th className="px-4 py-4">PRECIO</th>
                                    <th className="px-4 py-4">ESTADO</th>
                                    <th className="px-4 py-4">FECHAS</th>
                                    <th className="py-4 pl-4 pr-6 text-right">ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm dark:divide-white/5">
                                {paginatedProperties.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-12 text-center text-slate-400"
                                        >
                                            No se encontraron propiedades coincidentes.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedProperties.map((property) => (
                                        <tr
                                            key={property.id}
                                            className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            {/* Imagen */}
                                            <td className="py-4 pl-6 pr-3">
                                                <div className="size-14 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                                                    {property.cover_image_url ? (
                                                        <img
                                                            src={property.cover_image_url}
                                                            alt={property.name}
                                                            className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-slate-400">
                                                            <Building2 className="size-5" />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Propiedad */}
                                            <td className="max-w-xs px-4 py-4">
                                                <div className="flex flex-col gap-1">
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
                                                    {(property.short_description ||
                                                        property.description) && (
                                                        <span className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                            {property.short_description ||
                                                                property.seo_description}
                                                        </span>
                                                    )}
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                        <span className="inline-flex items-center gap-1">
                                                            <BedDouble className="size-3 text-slate-400" />
                                                            {property.bedrooms} hab.
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Bath className="size-3 text-slate-400" />
                                                            {property.bathrooms} baños
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Layers className="size-3 text-slate-400" />
                                                            {property.floors}{" "}
                                                            {property.floors === 1
                                                                ? "piso"
                                                                : "pisos"}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Car className="size-3 text-slate-400" />
                                                            {property.garage_capacity}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] font-semibold tabular-nums text-slate-400">
                                                        {property.area_v2.toLocaleString("en-US", {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}{" "}
                                                        v² ·{" "}
                                                        {property.area_m2.toLocaleString("en-US", {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}{" "}
                                                        m²
                                                        {property.construction_area_m2 !== null &&
                                                            ` · Const: ${property.construction_area_m2.toLocaleString("en-US")} m²`}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Proyecto */}
                                            <td className="px-4 py-4">
                                                <PropertyProjectBadge
                                                    property={property}
                                                    onClick={
                                                        can.manage
                                                            ? () => setAssigningProperty(property)
                                                            : undefined
                                                    }
                                                />
                                            </td>

                                            {/* Tipo */}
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

                                            {/* Precio */}
                                            <td className="px-4 py-4">
                                                <PropertyPrice
                                                    price={property.price}
                                                    currency={property.currency}
                                                    listingType={property.listing_type}
                                                    hasDeal={property.has_deal}
                                                    dealPrice={property.deal_price}
                                                />
                                            </td>

                                            {/* Estado */}
                                            <td className="px-4 py-4">
                                                {can.manage ? (
                                                    <div className="flex items-center gap-2">
                                                        <Switch
                                                            checked={property.is_active}
                                                            disabled={togglingId === property.id}
                                                            onCheckedChange={() =>
                                                                handleToggleStatus(property)
                                                            }
                                                            title={
                                                                property.is_active
                                                                    ? "Desactivar propiedad"
                                                                    : "Activar propiedad"
                                                            }
                                                        />
                                                        <span
                                                            className={`text-xs font-semibold ${
                                                                property.is_active
                                                                    ? "text-emerald-600 dark:text-emerald-400"
                                                                    : "text-slate-400"
                                                            }`}
                                                        >
                                                            {property.is_active
                                                                ? "Activa"
                                                                : "Inactiva"}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                                            property.is_active
                                                                ? "text-emerald-600 dark:text-emerald-400"
                                                                : "text-slate-400"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`size-1.5 rounded-full ${
                                                                property.is_active
                                                                    ? "bg-emerald-500"
                                                                    : "bg-slate-400"
                                                            }`}
                                                        />
                                                        {property.is_active ? "Activa" : "Inactiva"}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Fechas */}
                                            <td className="px-4 py-4 text-[11px] text-slate-500 dark:text-slate-400">
                                                <div className="flex flex-col gap-0.5 tabular-nums">
                                                    <span>Creada: {property.created_at}</span>
                                                    <span>Act.: {property.updated_at}</span>
                                                </div>
                                            </td>

                                            {/* Acciones */}
                                            <td className="py-4 pl-4 pr-6 text-right">
                                                <div className="flex items-center justify-end gap-1 text-slate-400">
                                                    <a
                                                        href={`/propiedades/${property.slug}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="rounded-lg p-1.5 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                        title="Ver ficha pública (SEO)"
                                                    >
                                                        <ExternalLink className="size-4" />
                                                    </a>

                                                    <button
                                                        type="button"
                                                        onClick={() => setViewingProperty(property)}
                                                        className="rounded-lg p-1.5 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                                        title="Ver detalles"
                                                    >
                                                        <Eye className="size-4" />
                                                    </button>

                                                    {can.manage && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEditSheet(property)
                                                                }
                                                                className="rounded-lg p-1.5 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                                                title="Editar propiedad"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPropertyToArchive(property)
                                                                }
                                                                className="rounded-lg p-1.5 transition-colors hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40 dark:hover:text-amber-400 cursor-pointer"
                                                                title="Archivar propiedad"
                                                            >
                                                                <Archive className="size-4" />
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

                    <TablePagination
                        currentPage={safePage}
                        totalItems={filteredProperties.length}
                        perPage={perPage}
                        onPageChange={setCurrentPage}
                        onPerPageChange={(nextPerPage) => {
                            setPerPage(nextPerPage);
                            setCurrentPage(1);
                        }}
                        itemLabel={isLocal ? "locales" : "propiedades"}
                    />
                </div>
            </div>

            {/* Wider Shadcn Sheet for Create / Edit Property */}
            {can.manage && (
                <PropertySheet
                    isOpen={isSheetOpen}
                    onOpenChange={setIsSheetOpen}
                    property={editingProperty}
                    propertyType={propertyType}
                    projects={projects}
                />
            )}

            {/* Assign Property to Project Sheet */}
            {can.manage && (
                <AssignProjectSheet
                    property={assigningProperty}
                    projects={projects}
                    onOpenChange={(open) => !open && setAssigningProperty(null)}
                />
            )}

            {/* Read-only Detail Sheet */}
            <PropertyDetailSheet
                property={viewingProperty}
                onOpenChange={(open) => !open && setViewingProperty(null)}
                canManage={can.manage}
                onEdit={openEditSheet}
            />

            {/* Shadcn Prompt (Dialog) for Archiving Property */}
            <Dialog
                open={Boolean(propertyToArchive)}
                onOpenChange={(open) => !open && setPropertyToArchive(null)}
            >
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-md dark:bg-[#0d1627]">
                    <DialogHeader className="space-y-2 text-left">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                            <Archive className="size-5" />
                        </div>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                            {isLocal ? "¿Archivar este local?" : "¿Archivar esta propiedad?"}
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {isLocal ? "El local" : "La propiedad"}{" "}
                            <strong className="text-slate-800 dark:text-slate-200">
                                {propertyToArchive?.name}
                            </strong>{" "}
                            se moverá a la sección de{" "}
                            <strong>{isLocal ? "Archivados" : "Archivadas"}</strong>. No se eliminará
                            permanentemente y podrás {isLocal ? "restaurarlo o eliminarlo" : "restaurarla o eliminarla"}{" "}
                            definitivamente más adelante.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 flex flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPropertyToArchive(null)}
                            disabled={isArchiving}
                            className="rounded-xl border-slate-200 text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmArchive}
                            disabled={isArchiving}
                            className="rounded-xl bg-[#0b1a30] px-4 py-2 text-xs font-bold text-white hover:bg-[#15233c] cursor-pointer"
                        >
                            {isArchiving && <Spinner className="mr-2" />}
                            {isLocal ? "Archivar Local" : "Archivar Propiedad"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default function PropertiesIndex(props: Props) {
    return <PropertiesManagementView {...props} propertyType="property" />;
}

PropertiesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "PROPIEDADES",
            href: "/dashboard/propiedades",
        },
    ],
};
