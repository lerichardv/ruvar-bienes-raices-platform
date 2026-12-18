import { Head, Link } from "@inertiajs/react";
import {
    Briefcase,
    Building2,
    Eye,
    FolderKanban,
    Mail,
    MapPin,
    Phone,
    Search,
    ShieldCheck,
    UserCheck,
    Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { TablePagination } from "@/components/ui/pagination";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { dashboard } from "@/routes";
import {
    type ConsolidatedCustomerItem,
    formatCurrencyHnl,
    PREQUALIFICATION_STATUS_BADGE_CLASSES,
} from "../prequalifications/types";

interface Props {
    customers: ConsolidatedCustomerItem[];
    stats: {
        total_customers: number;
        repeat_customers: number;
        total_prequalifications: number;
    };
    filters: {
        search: string;
    };
}

export default function CustomersIndex({ customers, stats, filters }: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [viewingCustomer, setViewingCustomer] = useState<ConsolidatedCustomerItem | null>(null);

    const filtered = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return customers;

        return customers.filter((customer) => {
            const linkedNames = customer.prequalifications
                .map((p) => p.property?.name ?? p.project?.name ?? "")
                .join(" ");

            const haystack = [
                customer.dni,
                customer.name,
                customer.email,
                customer.phone,
                customer.city,
                linkedNames,
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(query);
        });
    }, [customers, searchQuery]);

    const hasActiveFilters = searchQuery.trim() !== "";

    const paginated = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return filtered.slice(start, start + perPage);
    }, [filtered, currentPage, perPage]);

    return (
        <>
            <Head title="Clientes Consolidados - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            CLIENTES CONSOLIDADOS
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            CLIENTES UNIFICADOS POR SU NÚMERO DE DNI CON TODAS LAS PROPIEDADES Y
                            PROYECTOS VINCULADOS
                        </p>
                    </div>

                    <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <Link
                            href="/dashboard/clientes"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0b1a30] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white dark:bg-sky-500/20 dark:text-sky-300"
                        >
                            <Users className="size-3.5" />
                            <span>Clientes</span>
                        </Link>
                        <Link
                            href="/dashboard/precalificaciones"
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            <ShieldCheck className="size-3.5" />
                            <span>Precalificaciones</span>
                        </Link>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Users className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Clientes Únicos (DNI)
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total_customers}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                            <Building2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Recurrentes (2+ Propiedades)
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.repeat_customers}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <ShieldCheck className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Total Precalificaciones
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total_prequalifications}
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
                                placeholder="Buscar por DNI, nombre, correo, teléfono o propiedad..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                            />
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setCurrentPage(1);
                                }}
                                className="cursor-pointer px-2 text-xs font-bold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                            >
                                Limpiar
                            </button>
                        )}
                    </div>
                </div>

                {/* Customers Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Users className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                {hasActiveFilters
                                    ? "No hay clientes que coincidan con tu búsqueda"
                                    : "Aún no hay clientes registrados desde precalificaciones"}
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                {hasActiveFilters
                                    ? "Prueba con otro DNI, nombre o propiedad."
                                    : "Cuando un cliente complete el formulario de precalificación, su perfil consolidado por DNI aparecerá aquí."}
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setCurrentPage(1);
                                    }}
                                    className="mt-4 cursor-pointer rounded-xl"
                                >
                                    Restablecer búsqueda
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                        <tr>
                                            <th className="px-5 py-3.5">DNI / Cliente</th>
                                            <th className="px-5 py-3.5">Contacto</th>
                                            <th className="px-5 py-3.5">Perfil Financiero</th>
                                            <th className="px-5 py-3.5">Propiedades Vinculadas</th>
                                            <th className="px-5 py-3.5 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {paginated.map((customer) => (
                                            <tr
                                                key={customer.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-bold text-slate-900 dark:text-white">
                                                        {customer.name}
                                                    </div>
                                                    <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                                                        DNI: {customer.dni}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                                                        {customer.email}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                        {customer.phone} · {customer.city}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="font-bold tabular-nums text-slate-900 dark:text-white">
                                                        {formatCurrencyHnl(customer.income_value)}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {customer.income_type_label}
                                                        {customer.employment_tenure
                                                            ? ` · ${customer.employment_tenure}`
                                                            : ""}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {customer.prequalifications.map((item) => (
                                                            <span
                                                                key={item.id}
                                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                                                            >
                                                                {item.property ? (
                                                                    <Building2 className="size-3 text-sky-500" />
                                                                ) : (
                                                                    <FolderKanban className="size-3 text-indigo-500" />
                                                                )}
                                                                <span>
                                                                    {item.property?.name ??
                                                                        item.project?.name ??
                                                                        "Solicitud"}
                                                                </span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="cursor-pointer rounded-xl"
                                                        onClick={() => setViewingCustomer(customer)}
                                                    >
                                                        <Eye className="mr-1.5 size-3.5" />
                                                        Ver ficha (
                                                        {customer.prequalifications_count})
                                                    </Button>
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

            {/* Customer Detail Sheet */}
            <Sheet
                open={viewingCustomer !== null}
                onOpenChange={(open) => !open && setViewingCustomer(null)}
            >
                <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
                    {viewingCustomer && (
                        <>
                            <SheetHeader className="border-b px-6 py-5">
                                <SheetTitle>{viewingCustomer.name}</SheetTitle>
                                <SheetDescription>
                                    DNI:{" "}
                                    <span className="font-mono font-semibold">
                                        {viewingCustomer.dni}
                                    </span>{" "}
                                    · {viewingCustomer.prequalifications_count} precalificación(es)
                                </SheetDescription>
                            </SheetHeader>

                            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                                <div className="grid grid-cols-1 gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                                    <div className="flex items-start gap-2 text-sm">
                                        <Mail className="mt-0.5 size-4 text-muted-foreground" />
                                        <span className="truncate font-medium">
                                            {viewingCustomer.email}
                                        </span>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm">
                                        <Phone className="mt-0.5 size-4 text-muted-foreground" />
                                        <span className="font-medium">{viewingCustomer.phone}</span>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm">
                                        <MapPin className="mt-0.5 size-4 text-muted-foreground" />
                                        <span className="font-medium">{viewingCustomer.city}</span>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm">
                                        {viewingCustomer.income_type === "job" ? (
                                            <Briefcase className="mt-0.5 size-4 text-muted-foreground" />
                                        ) : (
                                            <UserCheck className="mt-0.5 size-4 text-muted-foreground" />
                                        )}
                                        <div>
                                            <span className="block font-semibold">
                                                {formatCurrencyHnl(viewingCustomer.income_value)}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {viewingCustomer.income_type_label}
                                                {viewingCustomer.employment_tenure
                                                    ? ` (${viewingCustomer.employment_tenure})`
                                                    : ""}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Propiedades y Proyectos Vinculados
                                    </h3>
                                    {viewingCustomer.prequalifications.map((item) => (
                                        <div
                                            key={item.id}
                                            className="space-y-2 rounded-xl border p-4 text-sm"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 font-semibold">
                                                    {item.property ? (
                                                        <Building2 className="size-4 text-sky-500" />
                                                    ) : (
                                                        <FolderKanban className="size-4 text-indigo-500" />
                                                    )}
                                                    <span>
                                                        {item.property?.name ??
                                                            item.project?.name ??
                                                            "Solicitud"}
                                                    </span>
                                                </div>
                                                <span
                                                    className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${PREQUALIFICATION_STATUS_BADGE_CLASSES[item.status]}`}
                                                >
                                                    {item.status_label}
                                                </span>
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                Enviada el {item.created_at} · Ingreso:{" "}
                                                {formatCurrencyHnl(item.income_value)}
                                            </div>

                                            {item.admin_response && (
                                                <div className="rounded-md bg-muted/50 p-2.5 text-xs">
                                                    <span className="font-semibold">
                                                        Respuesta enviada:
                                                    </span>{" "}
                                                    {item.admin_response}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </>
    );
}

CustomersIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "CLIENTES",
            href: "/dashboard/clientes",
        },
    ],
};
