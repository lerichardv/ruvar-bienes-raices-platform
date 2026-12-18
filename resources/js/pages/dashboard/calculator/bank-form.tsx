import { Landmark, Trash2, Upload } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Switch } from "@/components/ui/switch";
import { validateImageFileSize } from "@/lib/media-upload";

export interface BankFormValues {
    name: string;
    annualRate: string;
    minDownPayment: string;
    defaultTerm: string;
    maxTerm: string;
    sortOrder: string;
    notes: string;
    isActive: boolean;
    logoPreview: string | null;
}

interface BankFormProps {
    formId: string;
    values: BankFormValues;
    errors: Record<string, string>;
    onFieldChange: <K extends keyof BankFormValues>(field: K, value: BankFormValues[K]) => void;
    onLogoChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onRemoveLogo: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const inputClass =
    "h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden aria-invalid:border-rose-500 aria-invalid:ring-[3px] aria-invalid:ring-rose-500/20 dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400 dark:aria-invalid:border-rose-500 dark:aria-invalid:ring-rose-500/30";

export function BankForm({
    formId,
    values,
    errors,
    onFieldChange,
    onLogoChange,
    onRemoveLogo,
    onSubmit,
}: BankFormProps) {
    return (
        <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
            {/* Logo Upload */}
            <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Logotipo (opcional)
                </span>
                <div className="flex items-center gap-4">
                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#080d16]">
                        {values.logoPreview ? (
                            <img
                                src={values.logoPreview}
                                alt="Vista previa de logotipo"
                                className="size-full object-contain p-1.5"
                            />
                        ) : (
                            <Landmark className="size-6 text-slate-400" />
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200 dark:hover:bg-slate-800">
                            <Upload className="size-3.5" />
                            <span>{values.logoPreview ? "Cambiar logo" : "Subir logo"}</span>
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const error = validateImageFileSize(file);
                                        if (error) {
                                            toast.error(error);
                                            e.target.value = "";
                                            return;
                                        }
                                    }
                                    onLogoChange(e);
                                }}
                                className="hidden"
                            />
                        </label>

                        {values.logoPreview && (
                            <button
                                type="button"
                                onClick={onRemoveLogo}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Quitar</span>
                            </button>
                        )}
                    </div>
                </div>
                <InputError message={errors.logo} />
            </div>

            {/* Bank Name */}
            <div className="space-y-1.5">
                <label
                    htmlFor="bank-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                    Nombre del Banco *
                </label>
                <input
                    id="bank-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => onFieldChange("name", e.target.value)}
                    placeholder="Ej. BAC Credomatic"
                    className={inputClass}
                    aria-invalid={Boolean(errors.name)}
                />
                <InputError message={errors.name} />
            </div>

            {/* Rate & Min Down Payment */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label
                        htmlFor="bank-rate"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                        Tasa Anual (%) *
                    </label>
                    <input
                        id="bank-rate"
                        type="number"
                        min={0}
                        max={60}
                        step="0.05"
                        value={values.annualRate}
                        onChange={(e) => onFieldChange("annualRate", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.annual_interest_rate)}
                    />
                    <InputError message={errors.annual_interest_rate} />
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="bank-down"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                        Prima Mínima (%) *
                    </label>
                    <input
                        id="bank-down"
                        type="number"
                        min={0}
                        max={90}
                        step="0.5"
                        value={values.minDownPayment}
                        onChange={(e) => onFieldChange("minDownPayment", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.min_down_payment_percent)}
                    />
                    <InputError message={errors.min_down_payment_percent} />
                </div>
            </div>

            {/* Default Term, Max Term, Sort Order */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <label
                        htmlFor="bank-default-term"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                        Plazo Sugerido *
                    </label>
                    <input
                        id="bank-default-term"
                        type="number"
                        min={1}
                        max={40}
                        value={values.defaultTerm}
                        onChange={(e) => onFieldChange("defaultTerm", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.default_term_years)}
                    />
                    <InputError message={errors.default_term_years} />
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="bank-max-term"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                        Plazo Máximo *
                    </label>
                    <input
                        id="bank-max-term"
                        type="number"
                        min={1}
                        max={40}
                        value={values.maxTerm}
                        onChange={(e) => onFieldChange("maxTerm", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.max_term_years)}
                    />
                    <InputError message={errors.max_term_years} />
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="bank-sort"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                        Orden
                    </label>
                    <input
                        id="bank-sort"
                        type="number"
                        min={0}
                        max={9999}
                        value={values.sortOrder}
                        onChange={(e) => onFieldChange("sortOrder", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.sort_order)}
                    />
                    <InputError message={errors.sort_order} />
                </div>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
                <label
                    htmlFor="bank-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                    Notas / Condiciones (opcional)
                </label>
                <textarea
                    id="bank-notes"
                    rows={3}
                    value={values.notes}
                    onChange={(e) => onFieldChange("notes", e.target.value)}
                    placeholder="Ej. Tasa referencial para compra de vivienda, sujeta a evaluación crediticia."
                    aria-invalid={Boolean(errors.notes)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden aria-invalid:border-rose-500 aria-invalid:ring-[3px] aria-invalid:ring-rose-500/20 dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400 dark:aria-invalid:border-rose-500 dark:aria-invalid:ring-rose-500/30"
                />
                <InputError message={errors.notes} />
            </div>

            {/* Active Switch */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-[#080d16]">
                <div>
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                        Mostrar en la calculadora pública
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Solo los bancos activos pueden ser elegidos por los clientes.
                    </span>
                </div>
                <Switch
                    checked={values.isActive}
                    onCheckedChange={(checked) => onFieldChange("isActive", checked)}
                />
            </div>
        </form>
    );
}
