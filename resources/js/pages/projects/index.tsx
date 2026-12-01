import { Head, Link, router } from "@inertiajs/react";
import {
    Archive,
    Building2,
    CheckCircle2,
    Eye,
    FolderKanban,
    Layers,
    MapPin,
    Pencil,
    Plus,
    Search,
    Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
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
import { TablePagination } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { dashboard } from "@/routes";
import type { PropertyItem } from "../properties/types";
import { ProjectDetailSheet } from "./project-detail-sheet";
import { ProjectPropertiesSheet } from "./project-properties-sheet";
import { ProjectSheet } from "./project-sheet";
import type { ProjectFilters, ProjectItem, ProjectStats } from "./types";

interface Props {
    projects: ProjectItem[];
    availableProperties: PropertyItem[];
    stats: ProjectStats;
    filters: ProjectFilters;
    can: {
        manage: boolean;
        manage_properties: boolean;
    };
}

export default function ProjectsIndex({
    projects,
    availableProperties,
    stats,
    filters,
    can,
}: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [selectedStatus, setSelectedStatus] = useState(filters.status || "all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Create / Edit Project Sheet state
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

    // Assign Properties Sheet state
    const [assigningProject, setAssigningProject] = useState<ProjectItem | null>(null);

    // Detail Sheet state
    const [viewingProject, setViewingProject] = useState<ProjectItem | null>(null);

    // Archive confirmation Dialog state
    const [projectToArchive, setProjectToArchive] = useState<ProjectItem | null>(null);
    const [isArchiving, setIsArchiving] = useState(false);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    const openCreateSheet = () => {
        setEditingProject(null);
        setIsSheetOpen(true);
    };

    const openEditSheet = (project: ProjectItem) => {
        setEditingProject(project);
        setIsSheetOpen(true);
    };

    const handleToggleStatus = (project: ProjectItem) => {
        if (!can.manage || togglingId === project.id) {
            return;
        }

        setTogglingId(project.id);
        router.patch(
            `/proyectos/${project.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        project.is_active
                            ? "Proyecto marcado como inactivo."
                            : "Proyecto marcado como activo.",
                    );
                },
                onFinish: () => {
                    setTogglingId(null);
                },
            },
        );
    };

    const confirmArchive = () => {
        if (!projectToArchive) {
            return;
        }

        setIsArchiving(true);
        router.delete(`/proyectos/${projectToArchive.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Proyecto archivado correctamente.");
            },
            onFinish: () => {
                setIsArchiving(false);
                setProjectToArchive(null);
            },
        });
    };

    const filteredProjects = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return projects.filter((project) => {
            const matchesQuery =
                query === "" ||
                project.name.toLowerCase().includes(query) ||
                project.location.toLowerCase().includes(query) ||
                (project.description?.toLowerCase().includes(query) ?? false) ||
                project.amenities.some((amenity) => amenity.label.toLowerCase().includes(query));

            const matchesStatus =
                selectedStatus === "all" ||
                (selectedStatus === "active" ? project.is_active : !project.is_active);

            return matchesQuery && matchesStatus;
        });
    }, [projects, searchQuery, selectedStatus]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedStatus]);

    const totalPages = Math.max(1, Math.ceil(filteredProjects.length / perPage));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedProjects = useMemo(() => {
        const startIndex = (safePage - 1) * perPage;
        return filteredProjects.slice(startIndex, startIndex + perPage);
    }, [filteredProjects, safePage, perPage]);

    return (
        <>
            <Head title="Proyectos - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            GESTIÓN DE PROYECTOS
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            ADMINISTRA LOS DESARROLLOS INMOBILIARIOS Y LAS PROPIEDADES ASIGNADAS
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/proyectos/archivados"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <Archive className="size-4 text-slate-500" />
                            <span>Archivados</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                {stats.archived}
                            </span>
                        </Link>

                        {can.manage && (
                            <Button
                                type="button"
                                onClick={openCreateSheet}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b1a30] px-5 py-2.5 text-xs font-bold tracking-wide text-white shadow-xs transition-all hover:bg-[#15233c] hover:shadow cursor-pointer"
                            >
                                <Plus className="size-4 stroke-[2.5]" />
                                <span>+ Nuevo Proyecto</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0b1a30] dark:bg-slate-800 dark:text-white">
                            <FolderKanban className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                TOTAL PROYECTOS
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                PROYECTOS ACTIVOS
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.active}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-400">
                            <Building2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                PROPIEDADES ASIGNADAS
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.assigned_properties}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <Layers className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                SIN PROYECTO
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.unassigned_properties}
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
                            placeholder="Buscar proyecto por nombre, ubicación o amenidad..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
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
                                <option value="active">Activos</option>
                                <option value="inactive">Inactivos</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Projects Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-900/40">
                                    <th className="py-4 pl-6 pr-3">IMAGEN</th>
                                    <th className="px-4 py-4">PROYECTO</th>
                                    <th className="px-4 py-4">UBICACIÓN</th>
                                    <th className="px-4 py-4">PROPIEDADES</th>
                                    <th className="px-4 py-4">AMENIDADES</th>
                                    <th className="px-4 py-4">ESTADO</th>
                                    <th className="px-4 py-4">FECHAS</th>
                                    <th className="py-4 pl-4 pr-6 text-right">ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm dark:divide-white/5">
                                {paginatedProjects.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-12 text-center text-slate-400"
                                        >
                                            No se encontraron proyectos coincidentes.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedProjects.map((project) => {
                                        const previewAmenities = project.amenities.slice(0, 2);
                                        const extraCount = Math.max(
                                            0,
                                            project.amenities.length - 2,
                                        );

                                        return (
                                            <tr
                                                key={project.id}
                                                className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                {/* Imagen */}
                                                <td className="py-4 pl-6 pr-3">
                                                    <div className="size-14 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
                                                        {project.cover_image_url ? (
                                                            <img
                                                                src={project.cover_image_url}
                                                                alt={project.name}
                                                                className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                                                            />
                                                        ) : (
                                                            <div className="flex size-full items-center justify-center text-slate-400">
                                                                <FolderKanban className="size-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Proyecto */}
                                                <td className="max-w-xs px-4 py-4">
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="font-bold text-slate-900 dark:text-white">
                                                            {project.name}
                                                        </span>
                                                        <span className="line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                                                            {project.description ||
                                                                "Sin descripción registrada."}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Ubicación */}
                                                <td className="px-4 py-4">
                                                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                        <MapPin className="size-3.5 shrink-0 text-slate-400" />
                                                        <span className="max-w-44 truncate">
                                                            {project.location}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Propiedades */}
                                                <td className="px-4 py-4">
                                                    {can.manage ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setAssigningProject(project)
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-[#0b1a30] transition-colors hover:border-[#0b1a30]/30 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                                                            title="Asignar o gestionar propiedades"
                                                        >
                                                            <Building2 className="size-3.5 text-slate-500" />
                                                            <span className="tabular-nums">
                                                                {project.properties_count}
                                                            </span>
                                                            <span>
                                                                {project.properties_count === 1
                                                                    ? "propiedad"
                                                                    : "propiedades"}
                                                            </span>
                                                        </button>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                            <Building2 className="size-3.5 text-slate-400" />
                                                            {project.properties_count}{" "}
                                                            {project.properties_count === 1
                                                                ? "propiedad"
                                                                : "propiedades"}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Amenidades */}
                                                <td className="px-4 py-4">
                                                    {project.amenities.length === 0 ? (
                                                        <span className="text-xs text-slate-400">
                                                            Sin amenidades
                                                        </span>
                                                    ) : (
                                                        <div className="flex flex-wrap items-center gap-1">
                                                            {previewAmenities.map((item, idx) => (
                                                                <span
                                                                    key={`${item.label}-${idx}`}
                                                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                                                >
                                                                    {item.icon ? (
                                                                        <LucideIconByName
                                                                            name={item.icon}
                                                                            className="size-3 text-slate-500"
                                                                        />
                                                                    ) : (
                                                                        <Sparkles className="size-3 text-slate-400" />
                                                                    )}
                                                                    <span>{item.label}</span>
                                                                </span>
                                                            ))}
                                                            {extraCount > 0 && (
                                                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                                    +{extraCount}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Estado */}
                                                <td className="px-4 py-4">
                                                    {can.manage ? (
                                                        <div className="flex items-center gap-2">
                                                            <Switch
                                                                checked={project.is_active}
                                                                disabled={togglingId === project.id}
                                                                onCheckedChange={() =>
                                                                    handleToggleStatus(project)
                                                                }
                                                                title={
                                                                    project.is_active
                                                                        ? "Desactivar proyecto"
                                                                        : "Activar proyecto"
                                                                }
                                                            />
                                                            <span
                                                                className={`text-xs font-semibold ${
                                                                    project.is_active
                                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                                        : "text-slate-400"
                                                                }`}
                                                            >
                                                                {project.is_active
                                                                    ? "Activo"
                                                                    : "Inactivo"}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                                                project.is_active
                                                                    ? "text-emerald-600 dark:text-emerald-400"
                                                                    : "text-slate-400"
                                                            }`}
                                                        >
                                                            <span
                                                                className={`size-1.5 rounded-full ${
                                                                    project.is_active
                                                                        ? "bg-emerald-500"
                                                                        : "bg-slate-400"
                                                                }`}
                                                            />
                                                            {project.is_active
                                                                ? "Activo"
                                                                : "Inactivo"}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Fechas */}
                                                <td className="px-4 py-4 text-[11px] text-slate-500 dark:text-slate-400">
                                                    <div className="flex flex-col gap-0.5 tabular-nums">
                                                        <span>Creado: {project.created_at}</span>
                                                        <span>Act.: {project.updated_at}</span>
                                                    </div>
                                                </td>

                                                {/* Acciones */}
                                                <td className="py-4 pl-4 pr-6 text-right">
                                                    <div className="flex items-center justify-end gap-1 text-slate-400">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setViewingProject(project)
                                                            }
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
                                                                        setAssigningProject(project)
                                                                    }
                                                                    className="rounded-lg p-1.5 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400 cursor-pointer"
                                                                    title="Asignar propiedades"
                                                                >
                                                                    <Building2 className="size-4" />
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEditSheet(project)
                                                                    }
                                                                    className="rounded-lg p-1.5 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                                                    title="Editar proyecto"
                                                                >
                                                                    <Pencil className="size-4" />
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setProjectToArchive(project)
                                                                    }
                                                                    className="rounded-lg p-1.5 transition-colors hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40 dark:hover:text-amber-400 cursor-pointer"
                                                                    title="Archivar proyecto"
                                                                >
                                                                    <Archive className="size-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <TablePagination
                        currentPage={safePage}
                        totalItems={filteredProjects.length}
                        perPage={perPage}
                        onPageChange={setCurrentPage}
                        onPerPageChange={(nextPerPage) => {
                            setPerPage(nextPerPage);
                            setCurrentPage(1);
                        }}
                        itemLabel="proyectos"
                    />
                </div>
            </div>

            {/* Create / Edit Project Sheet */}
            {can.manage && (
                <ProjectSheet
                    isOpen={isSheetOpen}
                    onOpenChange={setIsSheetOpen}
                    project={editingProject}
                    availableProperties={availableProperties}
                    canManageProperties={can.manage_properties}
                />
            )}

            {/* Dedicated Assign Properties Sheet */}
            {can.manage && (
                <ProjectPropertiesSheet
                    project={assigningProject}
                    onOpenChange={(open) => !open && setAssigningProject(null)}
                    availableProperties={availableProperties}
                    canManageProperties={can.manage_properties}
                />
            )}

            {/* Read-only Detail Sheet */}
            <ProjectDetailSheet
                project={viewingProject}
                onOpenChange={(open) => !open && setViewingProject(null)}
                canManage={can.manage}
                onEdit={openEditSheet}
                onAssignProperties={(project) => setAssigningProject(project)}
            />

            {/* Archive Confirmation Dialog */}
            <Dialog
                open={Boolean(projectToArchive)}
                onOpenChange={(open) => !open && setProjectToArchive(null)}
            >
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-md dark:bg-[#0d1627]">
                    <DialogHeader className="space-y-2 text-left">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                            <Archive className="size-5" />
                        </div>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                            ¿Archivar este proyecto?
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            El proyecto{" "}
                            <strong className="text-slate-800 dark:text-slate-200">
                                {projectToArchive?.name}
                            </strong>{" "}
                            se moverá a la sección de <strong>Archivados</strong>. No se eliminará
                            permanentemente y podrás restaurarlo más adelante.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 flex flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setProjectToArchive(null)}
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
                            Archivar Proyecto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "PROYECTOS",
            href: "/proyectos",
        },
    ],
};
