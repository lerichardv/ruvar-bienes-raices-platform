import { Head, Link, router } from "@inertiajs/react";
import {
    ArrowUpRight,
    Building2,
    Calculator,
    Eye,
    History,
    Landmark,
    Pencil,
    Percent,
    Search,
    Trash2,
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
import { formatCurrencyAmount } from "@/lib/mortgage";
import { dashboard } from "@/routes";
import { BankSheet } from "./bank-sheet";
import { CalculationDetailDialog } from "./calculation-detail-dialog";
import type { BankItem, CalculatorDashboardStats, DashboardCalculationItem } from "./types";

interface Props {
    banks: BankItem[];
    calculations: DashboardCalculationItem[];
    stats: CalculatorDashboardStats;
    can: {
        manage: boolean;
    };
}

type ActiveTab = "banks" | "history";

export default function CalculatorDashboardIndex({ banks, calculations, stats, can }: Props) {
    const [activeTab, setActiveTab] = useState<ActiveTab>("banks");

    // Banks filters & pagination
    const [bankSearch, setBankSearch] = useState("");
    const [bankStatusFilter, setBankStatusFilter] = useState<"all" | "active" | "inactive">("all");
    const [bankPage, setBankPage] = useState(1);
    const [bankPerPage, setBankPerPage] = useState(10);

    // History filters & pagination
    const [historySearch, setHistorySearch] = useState("");
    const [historyCurrency, setHistoryCurrency] = useState<"all" | "USD" | "HNL">("all");
    const [historyRateMode, setHistoryRateMode] = useState<"all" | "bank" | "custom">("all");
    const [historySource, setHistorySource] = useState<"all" | "property" | "manual">("all");
    const [historyPage, setHistoryPage] = useState(1);
    const [historyPerPage, setHistoryPerPage] = useState(10);

    // Bank Sheet & Dialogs
    const [isBankSheetOpen, setIsBankSheetOpen] = useState(false);
    const [editingBank, setEditingBank] = useState<BankItem | null>(null);
    const [togglingBankId, setTogglingBankId] = useState<number | null>(null);
    const [bankToDelete, setBankToDelete] = useState<BankItem | null>(null);
    const [isDeletingBank, setIsDeletingBank] = useState(false);

    // Calculation Detail & Delete Dialogs
    const [viewingCalculation, setViewingCalculation] = useState<DashboardCalculationItem | null>(
        null,
    );
    const [calculationToDelete, setCalculationToDelete] = useState<DashboardCalculationItem | null>(
        null,
    );
    const [isDeletingCalculation, setIsDeletingCalculation] = useState(false);

    const openCreateBank = () => {
        setEditingBank(null);
        setIsBankSheetOpen(true);
    };

    const openEditBank = (bank: BankItem) => {
        setEditingBank(bank);
        setIsBankSheetOpen(true);
    };

    const handleToggleBank = (bank: BankItem) => {
        if (!can.manage || togglingBankId === bank.id) {
            return;
        }

        setTogglingBankId(bank.id);
        router.patch(
            `/dashboard/bancos/${bank.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        bank.is_active
                            ? "Banco ocultado de la calculadora."
                            : "Banco activado en la calculadora.",
                    );
                },
                onFinish: () => {
                    setTogglingBankId(null);
                },
            },
        );
    };

    const confirmDeleteBank = () => {
        if (!bankToDelete) {
            return;
        }

        setIsDeletingBank(true);
        router.delete(`/dashboard/bancos/${bankToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Banco eliminado correctamente.");
            },
            onFinish: () => {
                setIsDeletingBank(false);
                setBankToDelete(null);
            },
        });
    };

    const confirmDeleteCalculation = () => {
        if (!calculationToDelete) {
            return;
        }

        setIsDeletingCalculation(true);
        router.delete(`/dashboard/calculadora/historial/${calculationToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Cálculo eliminado del historial.");
            },
            onFinish: () => {
                setIsDeletingCalculation(false);
                setCalculationToDelete(null);
            },
        });
    };

    const filteredBanks = useMemo(() => {
        const q = bankSearch.trim().toLowerCase();
        return banks.filter((bank) => {
            const matchesQuery =
                q === "" ||
                bank.name.toLowerCase().includes(q) ||
                (bank.notes?.toLowerCase().includes(q) ?? false);
            const matchesStatus =
                bankStatusFilter === "all" ||
                (bankStatusFilter === "active" ? bank.is_active : !bank.is_active);
            return matchesQuery && matchesStatus;
        });
    }, [banks, bankSearch, bankStatusFilter]);

    const filteredCalculations = useMemo(() => {
        const q = historySearch.trim().toLowerCase();
        return calculations.filter((item) => {
            const matchesQuery =
                q === "" ||
                (item.property_name?.toLowerCase().includes(q) ?? false) ||
                item.bank_name.toLowerCase().includes(q) ||
                (item.user_name?.toLowerCase().includes(q) ?? false);
            const matchesCurrency = historyCurrency === "all" || item.currency === historyCurrency;
            const matchesRate =
                historyRateMode === "all" ||
                (historyRateMode === "custom" ? item.is_custom_rate : !item.is_custom_rate);
            const matchesSource =
                historySource === "all" ||
                (historySource === "property"
                    ? item.property_id !== null
                    : item.property_id === null);

            return matchesQuery && matchesCurrency && matchesRate && matchesSource;
        });
    }, [calculations, historySearch, historyCurrency, historyRateMode, historySource]);

    useEffect(() => {
        setBankPage(1);
    }, [bankSearch, bankStatusFilter]);

    useEffect(() => {
        setHistoryPage(1);
    }, [historySearch, historyCurrency, historyRateMode, historySource]);

    const safeBankPage = Math.min(
        bankPage,
        Math.max(1, Math.ceil(filteredBanks.length / bankPerPage)),
    );
    const paginatedBanks = useMemo(() => {
        const start = (safeBankPage - 1) * bankPerPage;
        return filteredBanks.slice(start, start + bankPerPage);
    }, [filteredBanks, safeBankPage, bankPerPage]);

    const safeHistoryPage = Math.min(
        historyPage,
        Math.max(1, Math.ceil(filteredCalculations.length / historyPerPage)),
    );
    const paginatedCalculations = useMemo(() => {
        const start = (safeHistoryPage - 1) * historyPerPage;
        return filteredCalculations.slice(start, start + historyPerPage);
    }, [filteredCalculations, safeHistoryPage, historyPerPage]);

    return (
        <>
            <Head title="Calculadora Financiera - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            CALCULADORA FINANCIERA
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            ADMINISTRA BANCOS, TASAS DE INTERÉS REFERENCIALES E HISTORIAL DE
                            CÁLCULOS
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/calculadora"
                            target="_blank"
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <Calculator className="size-4 text-sky-600 dark:text-sky-400" />
                            <span>Ver Calculadora Pública</span>
                            <ArrowUpRight className="size-3.5 text-slate-400" />
                        </Link>

                        {can.manage && (
                            <CreateButton label="Nuevo Banco" onClick={openCreateBank} />
                        )}
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <Landmark className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Bancos Activos
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.active_banks}{" "}
                                <span className="text-xs font-semibold text-slate-400">
                                    / {stats.total_banks}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <Percent className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Tasa Promedio
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.average_rate.toFixed(2)}%
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                            <History className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Cálculos Guardados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total_calculations}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Building2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Con Propiedad
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.property_calculations}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Module Tabs */}
                <div
                    role="tablist"
                    aria-label="Secciones de la calculadora financiera"
                    className="inline-flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "banks"}
                        onClick={() => setActiveTab("banks")}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                            activeTab === "banks"
                                ? "bg-[#0b1a30] text-white dark:bg-sky-400 dark:text-[#060b16]"
                                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                        }`}
                    >
                        <Landmark className="size-4" />
                        <span>Bancos y Tasas</span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                            {banks.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "history"}
                        onClick={() => setActiveTab("history")}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                            activeTab === "history"
                                ? "bg-[#0b1a30] text-white dark:bg-sky-400 dark:text-[#060b16]"
                                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                        }`}
                    >
                        <History className="size-4" />
                        <span>Historial de Cálculos</span>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                            {calculations.length}
                        </span>
                    </button>
                </div>

                {/* TAB 1: BANKS & RATES */}
                {activeTab === "banks" ? (
                    <div className="space-y-4">
                        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#0d1627]">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={bankSearch}
                                    onChange={(e) => setBankSearch(e.target.value)}
                                    placeholder="Buscar banco por nombre o notas..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                                />
                            </div>

                            <select
                                aria-label="Filtrar bancos por estado"
                                value={bankStatusFilter}
                                onChange={(e) =>
                                    setBankStatusFilter(
                                        e.target.value as "all" | "active" | "inactive",
                                    )
                                }
                                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                            >
                                <option value="all">Todos los estados</option>
                                <option value="active">Activos</option>
                                <option value="inactive">Inactivos</option>
                            </select>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                            {filteredBanks.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-14 text-center">
                                    <Landmark className="size-10 text-slate-400" />
                                    <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                                        No hay bancos registrados
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Agrega instituciones bancarias y sus tasas referenciales
                                        para ofrecerlas en la calculadora financiera.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#091120] dark:text-slate-400">
                                                    <th className="px-5 py-3.5">Banco</th>
                                                    <th className="px-5 py-3.5">Tasa Anual</th>
                                                    <th className="px-5 py-3.5">Prima Mín.</th>
                                                    <th className="px-5 py-3.5">Plazo</th>
                                                    <th className="px-5 py-3.5">Cálculos</th>
                                                    <th className="px-5 py-3.5">Activo</th>
                                                    {can.manage && (
                                                        <th className="px-5 py-3.5 text-right">
                                                            Acciones
                                                        </th>
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                {paginatedBanks.map((bank) => (
                                                    <tr
                                                        key={bank.id}
                                                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                                    >
                                                        <td className="px-5 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#080d16]">
                                                                    {bank.logo_url ? (
                                                                        <img
                                                                            src={bank.logo_url}
                                                                            alt={bank.name}
                                                                            className="size-full object-contain p-1"
                                                                        />
                                                                    ) : (
                                                                        <Landmark className="size-4 text-slate-400" />
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="font-bold text-[#0b1a30] dark:text-white">
                                                                        {bank.name}
                                                                    </div>
                                                                    {bank.notes && (
                                                                        <p className="max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                                                                            {bank.notes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <span className="inline-flex rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-extrabold tabular-nums text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                                                                {bank.annual_interest_rate.toFixed(
                                                                    2,
                                                                )}
                                                                %
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                                                            {bank.min_down_payment_percent}%
                                                        </td>
                                                        <td className="px-5 py-4 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                                                            {bank.default_term_years} años{" "}
                                                            <span className="text-slate-400">
                                                                (máx. {bank.max_term_years})
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                                                            {bank.calculations_count}
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <Switch
                                                                checked={bank.is_active}
                                                                disabled={
                                                                    !can.manage ||
                                                                    togglingBankId === bank.id
                                                                }
                                                                onCheckedChange={() =>
                                                                    handleToggleBank(bank)
                                                                }
                                                            />
                                                        </td>
                                                        {can.manage && (
                                                            <td className="px-5 py-4">
                                                                <div className="flex items-center justify-end gap-1.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openEditBank(bank)
                                                                        }
                                                                        title="Editar banco"
                                                                        aria-label={`Editar ${bank.name}`}
                                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:text-sky-300"
                                                                    >
                                                                        <Pencil className="size-3.5" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setBankToDelete(bank)
                                                                        }
                                                                        title="Eliminar banco"
                                                                        aria-label={`Eliminar ${bank.name}`}
                                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                                                                    >
                                                                        <Trash2 className="size-3.5" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="border-t border-slate-100 px-5 py-3 dark:border-white/10">
                                        <TablePagination
                                            totalItems={filteredBanks.length}
                                            currentPage={safeBankPage}
                                            perPage={bankPerPage}
                                            onPageChange={setBankPage}
                                            onPerPageChange={(next) => {
                                                setBankPerPage(next);
                                                setBankPage(1);
                                            }}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    /* TAB 2: CALCULATIONS HISTORY */
                    <div className="space-y-4">
                        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center dark:border-white/10 dark:bg-[#0d1627]">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={historySearch}
                                    onChange={(e) => setHistorySearch(e.target.value)}
                                    placeholder="Buscar por propiedad, banco o usuario..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <select
                                    aria-label="Filtrar por moneda"
                                    value={historyCurrency}
                                    onChange={(e) =>
                                        setHistoryCurrency(e.target.value as "all" | "USD" | "HNL")
                                    }
                                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                                >
                                    <option value="all">Todas las monedas</option>
                                    <option value="USD">Dólares ($)</option>
                                    <option value="HNL">Lempiras (L)</option>
                                </select>

                                <select
                                    aria-label="Filtrar por tipo de tasa"
                                    value={historyRateMode}
                                    onChange={(e) =>
                                        setHistoryRateMode(
                                            e.target.value as "all" | "bank" | "custom",
                                        )
                                    }
                                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                                >
                                    <option value="all">Todas las tasas</option>
                                    <option value="bank">Tasa de banco</option>
                                    <option value="custom">Tasa personalizada</option>
                                </select>

                                <select
                                    aria-label="Filtrar por origen del monto"
                                    value={historySource}
                                    onChange={(e) =>
                                        setHistorySource(
                                            e.target.value as "all" | "property" | "manual",
                                        )
                                    }
                                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                                >
                                    <option value="all">Todos los orígenes</option>
                                    <option value="property">Propiedad seleccionada</option>
                                    <option value="manual">Monto manual</option>
                                </select>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                            {filteredCalculations.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-14 text-center">
                                    <History className="size-10 text-slate-400" />
                                    <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                                        Sin cálculos registrados
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Cada simulación guardada desde la calculadora financiera
                                        aparecerá en este historial.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#091120] dark:text-slate-400">
                                                    <th className="px-5 py-3.5">Fecha</th>
                                                    <th className="px-5 py-3.5">
                                                        Propiedad / Monto
                                                    </th>
                                                    <th className="px-5 py-3.5">Banco y Tasa</th>
                                                    <th className="px-5 py-3.5">Prima / Plazo</th>
                                                    <th className="px-5 py-3.5">Cuota Mensual</th>
                                                    <th className="px-5 py-3.5 text-right">
                                                        Acciones
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                {paginatedCalculations.map((item) => (
                                                    <tr
                                                        key={item.id}
                                                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                                    >
                                                        <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                            <div className="font-semibold text-slate-700 dark:text-slate-200">
                                                                {item.created_at}
                                                            </div>
                                                            {item.user_name && (
                                                                <span className="text-[11px] text-slate-400">
                                                                    Por {item.user_name}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="font-bold text-[#0b1a30] dark:text-white">
                                                                {item.property_name ??
                                                                    "Monto Manual"}
                                                            </div>
                                                            <div className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                                                                {formatCurrencyAmount(
                                                                    item.property_price,
                                                                    item.currency,
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <span
                                                                className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                                                                    item.is_custom_rate
                                                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                                        : "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                                                }`}
                                                            >
                                                                {item.bank_name}
                                                            </span>
                                                            <div className="mt-1 text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                                                                {item.annual_interest_rate.toFixed(
                                                                    2,
                                                                )}
                                                                % anual
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                                                            <div>
                                                                Prima {item.down_payment_percent}% (
                                                                {formatCurrencyAmount(
                                                                    item.down_payment_amount,
                                                                    item.currency,
                                                                )}
                                                                )
                                                            </div>
                                                            <div className="text-slate-400">
                                                                {item.term_years} años
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="text-sm font-black tabular-nums text-[#0b1a30] dark:text-sky-300">
                                                                {formatCurrencyAmount(
                                                                    item.monthly_payment,
                                                                    item.currency,
                                                                )}
                                                            </div>
                                                            <div className="text-[11px] tabular-nums text-slate-400">
                                                                Intereses:{" "}
                                                                {formatCurrencyAmount(
                                                                    item.total_interest,
                                                                    item.currency,
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="flex items-center justify-end gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setViewingCalculation(item)
                                                                    }
                                                                    title="Ver desglose"
                                                                    aria-label={`Ver detalle del cálculo ${item.id}`}
                                                                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:text-sky-300"
                                                                >
                                                                    <Eye className="size-4" />
                                                                </button>
                                                                {can.manage && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setCalculationToDelete(
                                                                                item,
                                                                            )
                                                                        }
                                                                        title="Eliminar registro"
                                                                        aria-label={`Eliminar cálculo ${item.id}`}
                                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                                                                    >
                                                                        <Trash2 className="size-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="border-t border-slate-100 px-5 py-3 dark:border-white/10">
                                        <TablePagination
                                            totalItems={filteredCalculations.length}
                                            currentPage={safeHistoryPage}
                                            perPage={historyPerPage}
                                            onPageChange={setHistoryPage}
                                            onPerPageChange={(next) => {
                                                setHistoryPerPage(next);
                                                setHistoryPage(1);
                                            }}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Create / Edit Bank Sheet */}
            <BankSheet
                open={isBankSheetOpen}
                bank={editingBank}
                onOpenChange={setIsBankSheetOpen}
            />

            {/* Calculation Detail Dialog */}
            <CalculationDetailDialog
                calculation={viewingCalculation}
                onOpenChange={(open) => {
                    if (!open) {
                        setViewingCalculation(null);
                    }
                }}
            />

            {/* Delete Bank Confirmation */}
            <Dialog
                open={Boolean(bankToDelete)}
                onOpenChange={(open) => {
                    if (!open && !isDeletingBank) {
                        setBankToDelete(null);
                    }
                }}
            >
                <DialogContent className="bg-white sm:max-w-md dark:border-white/10 dark:bg-[#0d1627]">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-[#0b1a30] dark:text-white">
                            Eliminar banco
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            ¿Deseas eliminar{" "}
                            <strong className="font-semibold text-slate-800 dark:text-slate-200">
                                {bankToDelete?.name}
                            </strong>
                            ? Dejará de aparecer en la calculadora pública, pero se conservarán los
                            cálculos históricos ya realizados.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setBankToDelete(null)}
                            disabled={isDeletingBank}
                            className="cursor-pointer rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteBank}
                            disabled={isDeletingBank}
                            className="cursor-pointer rounded-xl"
                        >
                            {isDeletingBank ? (
                                <>
                                    <Spinner className="size-4" />
                                    <span>Eliminando...</span>
                                </>
                            ) : (
                                <span>Eliminar</span>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Calculation Confirmation */}
            <Dialog
                open={Boolean(calculationToDelete)}
                onOpenChange={(open) => {
                    if (!open && !isDeletingCalculation) {
                        setCalculationToDelete(null);
                    }
                }}
            >
                <DialogContent className="bg-white sm:max-w-md dark:border-white/10 dark:bg-[#0d1627]">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-[#0b1a30] dark:text-white">
                            Eliminar registro de cálculo
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            ¿Deseas eliminar el cálculo #{calculationToDelete?.id} del historial?
                            Esta acción no se puede deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCalculationToDelete(null)}
                            disabled={isDeletingCalculation}
                            className="cursor-pointer rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteCalculation}
                            disabled={isDeletingCalculation}
                            className="cursor-pointer rounded-xl"
                        >
                            {isDeletingCalculation ? (
                                <>
                                    <Spinner className="size-4" />
                                    <span>Eliminando...</span>
                                </>
                            ) : (
                                <span>Eliminar</span>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

CalculatorDashboardIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "CALCULADORA",
            href: "/dashboard/calculadora",
        },
    ],
};
