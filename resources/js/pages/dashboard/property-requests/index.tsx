import { Head, router } from "@inertiajs/react";
import {
    AlertCircle,
    Archive,
    Building2,
    CalendarClock,
    CheckCircle2,
    Clock,
    Eye,
    Inbox,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Search,
    Sparkles,
    User,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PROPERTY_SUBMISSION_TYPES } from "@/components/landing/property-request-modal";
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
import {
    buildCustomerWhatsAppHref,
    PropertyRequestDetailSheet,
} from "./property-request-detail-sheet";
import { PropertyRequestEmailDialog } from "./property-request-email-dialog";
import {
    type PropertyRequestAgentSummary,
    type PropertyRequestFilters,
    type PropertyRequestItem,
    type PropertyRequestStats,
    STATUS_BADGE_CLASSES,
    STATUS_DOT_CLASSES,
    STATUS_OPTIONS,
} from "./types";

interface Props {
    requests: PropertyRequestItem[];
    agents: PropertyRequestAgentSummary[];
    stats: PropertyRequestStats;
    filters: PropertyRequestFilters;
    can: {
        manage: boolean;
    };
}

export default function PropertyRequestsIndex({ requests, agents, stats, filters, can }: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [selectedStatus, setSelectedStatus] = useState(filters.status || "all");
    const [selectedListingType, setSelectedListingType] = useState(filters.listing_type || "all");
    const [selectedPropertyType, setSelectedPropertyType] = useState(
        filters.property_type || "all",
    );
    const [selectedAgent, setSelectedAgent] = useState(filters.assigned_to || "all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Detail Sheet (tracked by ID so it stays live-synced after updates/follow-ups/emails)
    const [viewingRequestId, setViewingRequestId] = useState<number | null>(null);
    const viewingRequest = useMemo(
        () => requests.find((item) => item.id === viewingRequestId) ?? null,
        [requests, viewingRequestId],
    );

    // Email Composer Dialog
    const [emailingRequest, setEmailingRequest] = useState<PropertyRequestItem | null>(null);

    // Archive Confirmation Dialog
    const [requestToArchive, setRequestToArchive] = useState<PropertyRequestItem | null>(null);
    const [isArchiving, setIsArchiving] = useState(false);

    const confirmArchive = () => {
        if (!requestToArchive) {
            return;
        }

        setIsArchiving(true);
        router.delete(`/dashboard/solicitudes/${requestToArchive.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (viewingRequestId === requestToArchive.id) {
                    setViewingRequestId(null);
                }
                toast.success("Solicitud archivada correctamente.");
            },
            onFinish: () => {
                setIsArchiving(false);
                setRequestToArchive(null);
            },
        });
    };

    const filteredRequests = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return requests.filter((item) => {
            const matchesQuery =
                query === "" ||
                item.name.toLowerCase().includes(query) ||
                item.email.toLowerCase().includes(query) ||
                item.phone.toLowerCase().includes(query) ||
                item.location.toLowerCase().includes(query) ||
                item.property_type_label.toLowerCase().includes(query) ||
                (item.message?.toLowerCase().includes(query) ?? false);

            const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;
            const matchesListingType =
                selectedListingType === "all" || item.listing_type === selectedListingType;
            const matchesPropertyType =
                selectedPropertyType === "all" || item.property_type === selectedPropertyType;
            const matchesAgent =
                selectedAgent === "all" ||
                (selectedAgent === "unassigned"
                    ? item.assigned_to === null
                    : String(item.assigned_to) === selectedAgent);

            return (
                matchesQuery &&
                matchesStatus &&
                matchesListingType &&
                matchesPropertyType &&
                matchesAgent
            );
        });
    }, [
        requests,
        searchQuery,
        selectedStatus,
        selectedListingType,
        selectedPropertyType,
        selectedAgent,
    ]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedStatus, selectedListingType, selectedPropertyType, selectedAgent]);

    const totalPages = Math.max(1, Math.ceil(filteredRequests.length / perPage));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedRequests = useMemo(() => {
        const start = (safePage - 1) * perPage;
        return filteredRequests.slice(start, start + perPage);
    }, [filteredRequests, safePage, perPage]);

    const hasActiveFilters =
        searchQuery.trim() !== "" ||
        selectedStatus !== "all" ||
        selectedListingType !== "all" ||
        selectedPropertyType !== "all" ||
        selectedAgent !== "all";

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedStatus("all");
        setSelectedListingType("all");
        setSelectedPropertyType("all");
        setSelectedAgent("all");
    };

    return (
        <>
            <Head title="Solicitudes de Propiedades - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            SOLICITUDES DE PROPIEDADES
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            GESTIONA PROPIETARIOS INTERESADOS EN VENDER O ALQUILAR CON RUVAR Y SU
                            SEGUIMIENTO COMERCIAL
                        </p>
                    </div>

                    {stats.overdue > 0 && (
                        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                            <AlertCircle className="size-4 shrink-0" />
                            <span>
                                {stats.overdue}{" "}
                                {stats.overdue === 1
                                    ? "seguimiento vencido"
                                    : "seguimientos vencidos"}
                            </span>
                        </div>
                    )}
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Inbox className="size-6" />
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
                                Nuevas (Sin Contactar)
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.new}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <CalendarClock className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                En Seguimiento
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.in_follow_up}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Captadas
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.qualified}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Toolbar */}
                <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por nombre, correo, teléfono, zona o mensaje..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                aria-label="Filtrar por estado"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Todos los estados</option>
                                {STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                aria-label="Filtrar por operación"
                                value={selectedListingType}
                                onChange={(e) => setSelectedListingType(e.target.value)}
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Venta y Alquiler</option>
                                <option value="sale">En Venta</option>
                                <option value="rent">En Alquiler</option>
                            </select>

                            <select
                                aria-label="Filtrar por tipo de inmueble"
                                value={selectedPropertyType}
                                onChange={(e) => setSelectedPropertyType(e.target.value)}
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Todos los inmuebles</option>
                                {PROPERTY_SUBMISSION_TYPES.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                aria-label="Filtrar por asesor"
                                value={selectedAgent}
                                onChange={(e) => setSelectedAgent(e.target.value)}
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Todos los asesores</option>
                                <option value="unassigned">Sin asignar</option>
                                {agents.map((agent) => (
                                    <option key={agent.id} value={String(agent.id)}>
                                        {agent.name}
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

                {/* Requests Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {filteredRequests.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Inbox className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                {hasActiveFilters
                                    ? "No hay solicitudes que coincidan con tus filtros"
                                    : "Aún no se han recibido solicitudes"}
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                {hasActiveFilters
                                    ? "Prueba ajustando los filtros para consultar otras solicitudes de propietarios."
                                    : "Cuando un propietario complete el formulario en la página principal, su solicitud aparecerá aquí."}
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
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#091120] dark:text-slate-400">
                                            <th className="px-5 py-3.5">Propietario</th>
                                            <th className="px-5 py-3.5">Propiedad & Zona</th>
                                            <th className="px-5 py-3.5">Estado & Seguimiento</th>
                                            <th className="px-5 py-3.5">Asesor</th>
                                            <th className="px-5 py-3.5 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {paginatedRequests.map((item) => {
                                            const whatsappHref = buildCustomerWhatsAppHref(item);

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                                >
                                                    {/* Owner Info */}
                                                    <td className="px-5 py-4 align-top">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setViewingRequestId(item.id)
                                                            }
                                                            className="cursor-pointer text-left font-bold text-[#0b1a30] transition-colors hover:text-sky-600 dark:text-white dark:hover:text-sky-300"
                                                        >
                                                            {item.name}
                                                        </button>
                                                        <div className="mt-1 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                            <div className="flex items-center gap-1.5">
                                                                <Phone className="size-3 shrink-0 text-slate-400" />
                                                                <span>{item.phone}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5">
                                                                <Mail className="size-3 shrink-0 text-slate-400" />
                                                                <span className="max-w-[220px] truncate">
                                                                    {item.email}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Property & Location */}
                                                    <td className="px-5 py-4 align-top">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span
                                                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                                                    item.listing_type === "sale"
                                                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                                        : "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                                                }`}
                                                            >
                                                                {item.listing_type_label}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                                                <Building2 className="size-3" />
                                                                {item.property_type_label}
                                                            </span>
                                                        </div>
                                                        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                                                            <MapPin className="size-3.5 shrink-0 text-slate-400" />
                                                            <span className="max-w-[240px] truncate">
                                                                {item.location}
                                                            </span>
                                                        </div>
                                                        {item.message && (
                                                            <p className="mt-1 line-clamp-1 max-w-[260px] text-[11px] text-slate-400">
                                                                {item.message}
                                                            </p>
                                                        )}
                                                    </td>

                                                    {/* Status & Follow-up */}
                                                    <td className="px-5 py-4 align-top">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE_CLASSES[item.status]}`}
                                                            >
                                                                <span
                                                                    className={`size-1.5 rounded-full ${STATUS_DOT_CLASSES[item.status]}`}
                                                                />
                                                                {item.status_label}
                                                            </span>

                                                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                                {item.follow_ups_count}{" "}
                                                                {item.follow_ups_count === 1
                                                                    ? "nota"
                                                                    : "notas"}
                                                            </span>
                                                        </div>

                                                        <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="size-3 shrink-0 text-slate-400" />
                                                                <span>
                                                                    Recibida {item.created_at}
                                                                </span>
                                                            </div>
                                                            {item.next_follow_up_at && (
                                                                <div
                                                                    className={`flex items-center gap-1 font-semibold ${
                                                                        item.is_follow_up_overdue
                                                                            ? "text-rose-600 dark:text-rose-400"
                                                                            : "text-amber-700 dark:text-amber-300"
                                                                    }`}
                                                                >
                                                                    <CalendarClock className="size-3 shrink-0" />
                                                                    <span>
                                                                        Próx:{" "}
                                                                        {item.next_follow_up_at}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>

                                                    {/* Assigned Agent */}
                                                    <td className="px-5 py-4 align-top">
                                                        {item.assigned_agent ? (
                                                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                                <User className="size-3.5 text-slate-400" />
                                                                <span>
                                                                    {item.assigned_agent.name}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs italic text-slate-400">
                                                                Sin asignar
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-5 py-4 align-top">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setViewingRequestId(item.id)
                                                                }
                                                                title="Ver detalle y seguimiento"
                                                                aria-label={`Ver detalle y seguimiento de ${item.name}`}
                                                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:text-sky-300"
                                                            >
                                                                <Eye className="size-4" />
                                                            </button>

                                                            {whatsappHref && (
                                                                <a
                                                                    href={whatsappHref}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Contactar por WhatsApp"
                                                                    aria-label={`Contactar por WhatsApp a ${item.name}`}
                                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 dark:border-white/10 dark:bg-[#080d16] dark:text-emerald-400 dark:hover:border-emerald-500/40"
                                                                >
                                                                    <MessageCircle className="size-4" />
                                                                </a>
                                                            )}

                                                            {can.manage && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setEmailingRequest(item)
                                                                        }
                                                                        title="Enviar correo electrónico"
                                                                        aria-label={`Enviar correo a ${item.name}`}
                                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-violet-600 transition-colors hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-[#080d16] dark:text-violet-400 dark:hover:border-violet-500/40"
                                                                    >
                                                                        <Mail className="size-4" />
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setRequestToArchive(
                                                                                item,
                                                                            )
                                                                        }
                                                                        title="Archivar solicitud"
                                                                        aria-label={`Archivar solicitud de ${item.name}`}
                                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                                                                    >
                                                                        <Archive className="size-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t border-slate-100 px-5 py-3 dark:border-white/10">
                                <TablePagination
                                    totalItems={filteredRequests.length}
                                    currentPage={safePage}
                                    perPage={perPage}
                                    onPageChange={setCurrentPage}
                                    onPerPageChange={(nextPerPage) => {
                                        setPerPage(nextPerPage);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Detail & Follow-Up Sheet */}
            <PropertyRequestDetailSheet
                requestItem={viewingRequest}
                agents={agents}
                canManage={can.manage}
                onOpenChange={(open) => {
                    if (!open) {
                        setViewingRequestId(null);
                    }
                }}
                onOpenEmail={(item) => setEmailingRequest(item)}
            />

            {/* Direct Customer Email Composer */}
            <PropertyRequestEmailDialog
                requestItem={emailingRequest}
                onOpenChange={(open) => {
                    if (!open) {
                        setEmailingRequest(null);
                    }
                }}
            />

            {/* Archive Confirmation Dialog */}
            <Dialog
                open={Boolean(requestToArchive)}
                onOpenChange={(open) => {
                    if (!open && !isArchiving) {
                        setRequestToArchive(null);
                    }
                }}
            >
                <DialogContent className="bg-white sm:max-w-md dark:border-white/10 dark:bg-[#0d1627]">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-[#0b1a30] dark:text-white">
                            Archivar solicitud
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            ¿Deseas archivar la solicitud de{" "}
                            <strong className="font-semibold text-slate-800 dark:text-slate-200">
                                {requestToArchive?.name}
                            </strong>
                            ? La solicitud se ocultará de la lista activa conservando su historial
                            en base de datos.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRequestToArchive(null)}
                            disabled={isArchiving}
                            className="cursor-pointer rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmArchive}
                            disabled={isArchiving}
                            className="cursor-pointer rounded-xl"
                        >
                            {isArchiving ? (
                                <>
                                    <Spinner className="size-4" />
                                    <span>Archivando...</span>
                                </>
                            ) : (
                                <span>Archivar</span>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

PropertyRequestsIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "SOLICITUDES",
            href: "/dashboard/solicitudes",
        },
    ],
};
