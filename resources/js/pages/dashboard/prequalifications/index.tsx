import { Head, Link, router } from "@inertiajs/react";
import {
    Archive,
    Building2,
    CheckCircle2,
    Clock,
    Eye,
    FolderKanban,
    Mail,
    Search,
    ShieldCheck,
    Sparkles,
    Users,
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
import { TablePagination } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { dashboard } from "@/routes";
import { PrequalificationDetailSheet } from "./prequalification-detail-sheet";
import {
    formatCurrencyHnl,
    PREQUALIFICATION_STATUS_BADGE_CLASSES,
    PREQUALIFICATION_STATUS_OPTIONS,
    type PrequalificationAgentSummary,
    type PrequalificationItem,
    type PrequalificationStats,
} from "./types";

interface Props {
    prequalifications: PrequalificationItem[];
    agents: PrequalificationAgentSummary[];
    stats: PrequalificationStats;
    filters: {
        search: string;
        status: string;
    };
    can: {
        manage: boolean;
    };
}

export default function PrequalificationsIndex({
    prequalifications,
    agents,
    stats,
    filters,
    can,
}: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [selectedStatus, setSelectedStatus] = useState(filters.status || "all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const [viewingId, setViewingId] = useState<number | null>(null);
    const viewingItem = useMemo(
        () => prequalifications.find((item) => item.id === viewingId) ?? null,
        [prequalifications, viewingId],
    );

    const [itemToArchive, setItemToArchive] = useState<PrequalificationItem | null>(null);
    const [archiving, setArchiving] = useState(false);

    const filtered = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return prequalifications.filter((item) => {
            if (selectedStatus !== "all" && item.status !== selectedStatus) {
                return false;
            }

            if (!query) {
                return true;
            }

            const haystack = [
                item.customer?.name ?? "",
                item.customer?.dni ?? "",
                item.customer?.email ?? "",
                item.customer?.phone ?? "",
                item.city,
                item.property?.name ?? "",
                item.project?.name ?? "",
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(query);
        });
    }, [prequalifications, searchQuery, selectedStatus]);

    const hasActiveFilters = searchQuery.trim() !== "" || selectedStatus !== "all";

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedStatus("all");
        setCurrentPage(1);
    };

    const paginated = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return filtered.slice(start, start + perPage);
    }, [filtered, currentPage, perPage]);

    const handleArchive = () => {
        if (!itemToArchive) return;
        setArchiving(true);

        router.delete(`/dashboard/precalificaciones/${itemToArchive.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Precalificación archivada.");
                setItemToArchive(null);
            },
            onError: () => {
                toast.error("No se pudo archivar la precalificación.");
            },
            onFinish: () => setArchiving(false),
        });
    };

    return (
        <>
            <Head title="Precalificaciones - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            PRECALIFICACIONES CREDITICIAS
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            EVALÚA SOLICITUDES DE FINANCIAMIENTO, RESPONDE POR CORREO Y CONSULTA
                            CLIENTES CONSOLIDADOS POR DNI
                        </p>
                    </div>

                    <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <Link
                            href="/dashboard/clientes"
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            <Users className="size-3.5" />
                            <span>Clientes</span>
                        </Link>
                        <Link
                            href="/dashboard/precalificaciones"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0b1a30] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white dark:bg-sky-500/20 dark:text-sky-300"
                        >
                            <ShieldCheck className="size-3.5" />
                            <span>Precalificaciones</span>
                        </Link>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <ShieldCheck className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Total Solicitudes
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                            <Sparkles className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Pendientes
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.pending}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Clock className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                En Revisión
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.in_review}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Precalificados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.approved}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Toolbar */}
                <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                placeholder="Buscar por DNI, nombre, correo, teléfono o inmueble..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                aria-label="Filtrar por estado"
                                value={selectedStatus}
                                onChange={(e) => {
                                    setSelectedStatus(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Todos los estados</option>
                                {PREQUALIFICATION_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="cursor-pointer px-2 text-xs font-bold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                                >
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Prequalifications Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <ShieldCheck className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                {hasActiveFilters
                                    ? "No hay precalificaciones que coincidan con tus filtros"
                                    : "Aún no se han recibido precalificaciones"}
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                {hasActiveFilters
                                    ? "Prueba ajustando los filtros para consultar otras solicitudes."
                                    : "Cuando un cliente complete el formulario de precalificación en una propiedad o proyecto, aparecerá aquí."}
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="mt-4 cursor-pointer rounded-xl"
                                >
                                    Restablecer filtros
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                        <tr>
                                            <th className="px-5 py-3.5">Cliente / DNI</th>
                                            <th className="px-5 py-3.5">Propiedad / Proyecto</th>
                                            <th className="px-5 py-3.5">Ingresos</th>
                                            <th className="px-5 py-3.5">Estado</th>
                                            <th className="px-5 py-3.5">Respuesta Correo</th>
                                            <th className="px-5 py-3.5">Fecha</th>
                                            <th className="px-5 py-3.5 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {paginated.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-bold text-slate-900 dark:text-white">
                                                        {item.customer?.name}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                        DNI:{" "}
                                                        <span className="font-mono font-medium">
                                                            {item.customer?.dni}
                                                        </span>{" "}
                                                        · {item.customer?.phone}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {item.property ? (
                                                        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                                                            <Building2 className="size-3.5 text-sky-500" />
                                                            <span>{item.property.name}</span>
                                                        </div>
                                                    ) : item.project ? (
                                                        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                                                            <FolderKanban className="size-3.5 text-indigo-500" />
                                                            <span>{item.project.name}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                        {item.city}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="font-bold tabular-nums text-slate-900 dark:text-white">
                                                        {formatCurrencyHnl(item.income_value)}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {item.income_type_label}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PREQUALIFICATION_STATUS_BADGE_CLASSES[item.status]}`}
                                                    >
                                                        {item.status_label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {item.responded_at ? (
                                                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                            <CheckCircle2 className="size-3.5" />
                                                            Enviada
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                                                            <Clock className="size-3.5" />
                                                            Pendiente
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                    {item.created_at}
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="cursor-pointer rounded-xl"
                                                            onClick={() => setViewingId(item.id)}
                                                        >
                                                            {can.manage ? (
                                                                <>
                                                                    <Mail className="mr-1.5 size-3.5" />
                                                                    Gestionar
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Eye className="mr-1.5 size-3.5" />
                                                                    Ver
                                                                </>
                                                            )}
                                                        </Button>

                                                        {can.manage && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="cursor-pointer rounded-xl"
                                                                onClick={() =>
                                                                    setItemToArchive(item)
                                                                }
                                                                title="Archivar"
                                                            >
                                                                <Archive className="size-4 text-slate-400" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t border-slate-100 px-5 py-3.5 dark:border-white/10">
                                <TablePagination
                                    totalItems={filtered.length}
                                    currentPage={currentPage}
                                    perPage={perPage}
                                    onPageChange={setCurrentPage}
                                    onPerPageChange={(next) => {
                                        setPerPage(next);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            <PrequalificationDetailSheet
                prequalification={viewingItem}
                agents={agents}
                canManage={can.manage}
                onClose={() => setViewingId(null)}
            />

            <Dialog
                open={itemToArchive !== null}
                onOpenChange={(open) => !open && setItemToArchive(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Archivar Precalificación</DialogTitle>
                        <DialogDescription>
                            ¿Seguro que deseas archivar la precalificación de{" "}
                            <span className="font-semibold text-foreground">
                                {itemToArchive?.customer?.name}
                            </span>
                            ? El registro consolidado del cliente se conservará.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setItemToArchive(null)}
                            disabled={archiving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleArchive}
                            disabled={archiving}
                        >
                            {archiving ? (
                                <>
                                    <Spinner className="mr-2 size-4" />
                                    Archivando...
                                </>
                            ) : (
                                "Archivar"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

PrequalificationsIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "PRECALIFICACIONES",
            href: "/dashboard/precalificaciones",
        },
    ],
};
