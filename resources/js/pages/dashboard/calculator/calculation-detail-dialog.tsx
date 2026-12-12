import { Link } from "@inertiajs/react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { useMemo } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { buildYearlyAmortizationSchedule, formatCurrencyAmount } from "@/lib/mortgage";
import type { DashboardCalculationItem } from "./types";

interface CalculationDetailDialogProps {
    calculation: DashboardCalculationItem | null;
    onOpenChange: (open: boolean) => void;
}

export function CalculationDetailDialog({
    calculation,
    onOpenChange,
}: CalculationDetailDialogProps) {
    const schedule = useMemo(
        () =>
            calculation
                ? buildYearlyAmortizationSchedule(
                      calculation.loan_amount,
                      calculation.annual_interest_rate,
                      calculation.term_years,
                  )
                : [],
        [calculation],
    );

    return (
        <Dialog open={Boolean(calculation)} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[88vh] overflow-y-auto bg-white sm:max-w-2xl dark:border-white/10 dark:bg-[#0d1627]">
                {calculation && (
                    <div className="space-y-5">
                        <DialogHeader>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                                <Calculator className="size-4" />
                                <span>Detalle de Simulación #{calculation.id}</span>
                            </div>
                            <DialogTitle className="text-xl font-black text-[#0b1a30] dark:text-white">
                                {calculation.property_name ?? "Monto ingresado manualmente"}
                            </DialogTitle>
                            <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                <span>Realizado el {calculation.created_at}</span>
                                <span>·</span>
                                <span>
                                    {calculation.bank_name} (
                                    {calculation.annual_interest_rate.toFixed(2)}% anual)
                                </span>
                                {calculation.property_slug && (
                                    <Link
                                        href={`/propiedades/${calculation.property_slug}`}
                                        className="inline-flex items-center gap-1 font-bold text-sky-600 hover:underline dark:text-sky-400"
                                    >
                                        <span>Ver propiedad</span>
                                        <ArrowUpRight className="size-3" />
                                    </Link>
                                )}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Cuota Mensual
                                </span>
                                <strong className="mt-1 block text-lg font-black tabular-nums text-[#0b1a30] dark:text-sky-300">
                                    {formatCurrencyAmount(
                                        calculation.monthly_payment,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Precio Inmueble
                                </span>
                                <strong className="mt-1 block text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                    {formatCurrencyAmount(
                                        calculation.property_price,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Prima ({calculation.down_payment_percent}%)
                                </span>
                                <strong className="mt-1 block text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                                    {formatCurrencyAmount(
                                        calculation.down_payment_amount,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Monto Financiado
                                </span>
                                <strong className="mt-1 block text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                    {formatCurrencyAmount(
                                        calculation.loan_amount,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Total Intereses
                                </span>
                                <strong className="mt-1 block text-sm font-bold tabular-nums text-amber-700 dark:text-amber-300">
                                    {formatCurrencyAmount(
                                        calculation.total_interest,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#080d16]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Total a Pagar ({calculation.term_years} años)
                                </span>
                                <strong className="mt-1 block text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                    {formatCurrencyAmount(
                                        calculation.total_payment,
                                        calculation.currency,
                                    )}
                                </strong>
                            </div>
                        </div>

                        {schedule.length > 0 && (
                            <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/10">
                                <div className="bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:bg-[#080d16] dark:text-slate-400">
                                    Resumen Anual de Amortización
                                </div>
                                <div className="max-h-60 overflow-y-auto">
                                    <table className="w-full border-collapse text-left text-xs">
                                        <thead className="sticky top-0 bg-white dark:bg-[#0d1627]">
                                            <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-white/10">
                                                <th className="px-4 py-2">Año</th>
                                                <th className="px-4 py-2 text-right">Capital</th>
                                                <th className="px-4 py-2 text-right">Interés</th>
                                                <th className="px-4 py-2 text-right">Saldo</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                            {schedule.map((row) => (
                                                <tr key={row.year}>
                                                    <td className="px-4 py-2 font-bold tabular-nums text-slate-700 dark:text-slate-200">
                                                        Año {row.year}
                                                    </td>
                                                    <td className="px-4 py-2 text-right tabular-nums text-sky-700 dark:text-sky-300">
                                                        {formatCurrencyAmount(
                                                            row.principalPaid,
                                                            calculation.currency,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-2 text-right tabular-nums text-amber-700 dark:text-amber-300">
                                                        {formatCurrencyAmount(
                                                            row.interestPaid,
                                                            calculation.currency,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-2 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                                                        {formatCurrencyAmount(
                                                            row.endingBalance,
                                                            calculation.currency,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
