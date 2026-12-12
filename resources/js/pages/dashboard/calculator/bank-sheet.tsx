import { router } from "@inertiajs/react";
import { Landmark, Save, Trash2, Upload } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import type { BankItem } from "./types";

interface BankSheetProps {
    open: boolean;
    bank: BankItem | null;
    onOpenChange: (open: boolean) => void;
}

export function BankSheet({ open, bank, onOpenChange }: BankSheetProps) {
    const isEditing = bank !== null;

    const [name, setName] = useState("");
    const [annualRate, setAnnualRate] = useState("10.5");
    const [minDownPayment, setMinDownPayment] = useState("10");
    const [defaultTerm, setDefaultTerm] = useState("20");
    const [maxTerm, setMaxTerm] = useState("30");
    const [sortOrder, setSortOrder] = useState("0");
    const [notes, setNotes] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [clearLogo, setClearLogo] = useState(false);

    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!open) {
            return;
        }

        if (bank) {
            setName(bank.name);
            setAnnualRate(String(bank.annual_interest_rate));
            setMinDownPayment(String(bank.min_down_payment_percent));
            setDefaultTerm(String(bank.default_term_years));
            setMaxTerm(String(bank.max_term_years));
            setSortOrder(String(bank.sort_order));
            setNotes(bank.notes ?? "");
            setIsActive(bank.is_active);
            setLogoFile(null);
            setLogoPreview(bank.logo_url);
            setClearLogo(false);
        } else {
            setName("");
            setAnnualRate("10.5");
            setMinDownPayment("10");
            setDefaultTerm("20");
            setMaxTerm("30");
            setSortOrder("0");
            setNotes("");
            setIsActive(true);
            setLogoFile(null);
            setLogoPreview(null);
            setClearLogo(false);
        }

        setErrors({});
    }, [open, bank]);

    useEffect(() => {
        return () => {
            if (logoPreview?.startsWith("blob:")) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (!file) {
            return;
        }

        if (logoPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
        }

        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
        setClearLogo(false);
    };

    const handleRemoveLogo = () => {
        if (logoPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(logoPreview);
        }

        setLogoFile(null);
        setLogoPreview(null);
        setClearLogo(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload: Record<string, string | number | boolean | File | null> = {
            name,
            annual_interest_rate: annualRate,
            min_down_payment_percent: minDownPayment,
            default_term_years: defaultTerm,
            max_term_years: maxTerm,
            sort_order: sortOrder || "0",
            notes,
            is_active: isActive,
        };

        if (logoFile) {
            payload.logo = logoFile;
        }

        if (isEditing && clearLogo) {
            payload.clear_logo = true;
        }

        if (isEditing && bank) {
            payload._method = "put";
            router.post(`/dashboard/bancos/${bank.id}`, payload, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Banco actualizado correctamente.");
                    onOpenChange(false);
                },
                onError: (validationErrors) => {
                    setErrors(validationErrors);
                    toast.error("Revisa los campos del formulario.");
                },
                onFinish: () => {
                    setProcessing(false);
                },
            });

            return;
        }

        router.post("/dashboard/bancos", payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Banco creado correctamente.");
                onOpenChange(false);
            },
            onError: (validationErrors) => {
                setErrors(validationErrors);
                toast.error("Revisa los campos del formulario.");
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const inputClass =
        "h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400";

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col overflow-y-auto bg-white p-6 sm:max-w-xl sm:p-8 dark:bg-[#0d1627]"
            >
                <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        <Landmark className="size-4" />
                        <span>{isEditing ? "Editar Banco" : "Nuevo Banco"}</span>
                    </div>
                    <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                        {isEditing ? bank?.name : "Registrar Institución Financiera"}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                        Configura la tasa anual referencial, prima mínima y plazos disponibles para
                        la calculadora financiera pública.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="mt-5 flex flex-1 flex-col gap-5">
                    {/* Logo Upload */}
                    <div className="space-y-2">
                        <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            Logotipo (opcional)
                        </span>
                        <div className="flex items-center gap-4">
                            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#080d16]">
                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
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
                                    <span>{logoPreview ? "Cambiar logo" : "Subir logo"}</span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleLogoChange}
                                        className="hidden"
                                    />
                                </label>

                                {logoPreview && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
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
                            Nombre del Banco
                        </label>
                        <input
                            id="bank-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ej. BAC Credomatic"
                            className={inputClass}
                            required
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
                                Tasa Anual (%)
                            </label>
                            <input
                                id="bank-rate"
                                type="number"
                                min={0}
                                max={60}
                                step="0.05"
                                value={annualRate}
                                onChange={(e) => setAnnualRate(e.target.value)}
                                className={inputClass}
                                required
                            />
                            <InputError message={errors.annual_interest_rate} />
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="bank-down"
                                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                            >
                                Prima Mínima (%)
                            </label>
                            <input
                                id="bank-down"
                                type="number"
                                min={0}
                                max={90}
                                step="0.5"
                                value={minDownPayment}
                                onChange={(e) => setMinDownPayment(e.target.value)}
                                className={inputClass}
                                required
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
                                Plazo Sugerido
                            </label>
                            <input
                                id="bank-default-term"
                                type="number"
                                min={1}
                                max={40}
                                value={defaultTerm}
                                onChange={(e) => setDefaultTerm(e.target.value)}
                                className={inputClass}
                                required
                            />
                            <InputError message={errors.default_term_years} />
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="bank-max-term"
                                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                            >
                                Plazo Máximo
                            </label>
                            <input
                                id="bank-max-term"
                                type="number"
                                min={1}
                                max={40}
                                value={maxTerm}
                                onChange={(e) => setMaxTerm(e.target.value)}
                                className={inputClass}
                                required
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
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className={inputClass}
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
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Ej. Tasa referencial para compra de vivienda, sujeta a evaluación crediticia."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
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
                        <Switch checked={isActive} onCheckedChange={setIsActive} />
                    </div>

                    <SheetFooter className="mt-auto border-t border-slate-100 pt-4 sm:justify-end dark:border-white/10">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="cursor-pointer rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="cursor-pointer rounded-xl bg-[#0b1a30] text-white hover:bg-[#132645] dark:bg-sky-400 dark:text-[#060b16] dark:hover:bg-sky-300"
                        >
                            {processing ? (
                                <>
                                    <Spinner className="size-4" />
                                    <span>Guardando...</span>
                                </>
                            ) : (
                                <>
                                    <Save className="size-4" />
                                    <span>{isEditing ? "Guardar Cambios" : "Crear Banco"}</span>
                                </>
                            )}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
