import { Check, Pencil, Phone, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { COUNTRY_CODE_OPTIONS } from "@/lib/phone";
import { cn } from "@/lib/utils";
import type { WhatsAppNumberConfig } from "@/types/auth";

interface WhatsAppNumbersFieldProps {
    items: WhatsAppNumberConfig[];
    canManage: boolean;
    onChange: (nextItems: WhatsAppNumberConfig[]) => void;
}

const fieldErrorClass =
    "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40";

export function WhatsAppNumbersField({
    items,
    canManage,
    onChange,
}: WhatsAppNumbersFieldProps) {
    const [countryCode, setCountryCode] = useState<string>("+504");
    const [numberDigits, setNumberDigits] = useState<string>("");
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [inputError, setInputError] = useState<string | null>(null);

    const resetEditor = () => {
        setCountryCode("+504");
        setNumberDigits("");
        setEditingIndex(null);
        setInputError(null);
    };

    const validateEntry = (code: string, digits: string): string | null => {
        if (!/^\+\d{1,4}$/.test(code)) {
            return "Selecciona un código de país válido.";
        }
        if (!/^\d{6,15}$/.test(digits)) {
            return "Ingresa entre 6 y 15 dígitos numéricos (sin espacios ni guiones).";
        }
        const isDuplicate = items.some(
            (item, idx) =>
                idx !== editingIndex && item.country_code === code && item.number === digits,
        );
        if (isDuplicate) {
            return "Este número ya está registrado en la lista.";
        }
        return null;
    };

    const handleSaveEntry = () => {
        const cleanedDigits = numberDigits.replace(/\D/g, "");
        const error = validateEntry(countryCode, cleanedDigits);
        if (error) {
            setInputError(error);
            return;
        }

        const entry: WhatsAppNumberConfig = {
            country_code: countryCode,
            number: cleanedDigits,
        };

        if (editingIndex !== null) {
            const next = items.map((item, idx) => (idx === editingIndex ? entry : item));
            onChange(next);
        } else {
            onChange([...items, entry]);
        }

        resetEditor();
    };

    const handleStartEdit = (index: number) => {
        const target = items[index];
        if (!target) {
            return;
        }
        setCountryCode(target.country_code || "+504");
        setNumberDigits(target.number || "");
        setEditingIndex(index);
        setInputError(null);
    };

    const handleDelete = (index: number) => {
        const next = items.filter((_, idx) => idx !== index);
        onChange(next);
        if (editingIndex === index) {
            resetEditor();
        } else if (editingIndex !== null && editingIndex > index) {
            setEditingIndex(editingIndex - 1);
        }
    };

    return (
        <div className="space-y-3">
            {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 text-xs text-slate-500 dark:border-white/15 dark:bg-slate-900/30 dark:text-slate-400">
                    No hay números configurados aún. Agrega al menos uno y presiona{" "}
                    <strong className="font-semibold text-slate-700 dark:text-slate-200">
                        Guardar
                    </strong>
                    .
                </div>
            ) : (
                <ul className="space-y-2">
                    {items.map((item, idx) => (
                        <li
                            key={`${item.country_code}-${item.number}-${idx}`}
                            className={cn(
                                "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                                editingIndex === idx
                                    ? "border-sky-500 bg-sky-50/50 dark:border-sky-400 dark:bg-sky-950/25"
                                    : "border-slate-200/80 bg-slate-50/70 dark:border-white/10 dark:bg-slate-900/40",
                            )}
                        >
                            <div className="flex items-center gap-2.5">
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                    #{idx + 1}
                                </span>
                                <Phone className="size-3.5 shrink-0 text-slate-400" />
                                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
                                    {item.country_code} {item.number}
                                </span>
                            </div>

                            {canManage && (
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleStartEdit(idx)}
                                        className="size-8 cursor-pointer text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                        title="Editar número"
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(idx)}
                                        className="size-8 cursor-pointer text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                        title="Eliminar número"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {canManage && (
                <div className="space-y-2 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-[#080d16]">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <select
                            aria-label="Código de país WhatsApp"
                            value={countryCode}
                            onChange={(e) => {
                                setCountryCode(e.target.value);
                                setInputError(null);
                            }}
                            className="h-9 w-full shrink-0 rounded-lg border border-input bg-background px-2 text-xs font-semibold sm:w-28"
                        >
                            {COUNTRY_CODE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>

                        <input
                            type="text"
                            inputMode="numeric"
                            value={numberDigits}
                            onChange={(e) => {
                                setNumberDigits(e.target.value.replace(/\D/g, ""));
                                setInputError(null);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleSaveEntry();
                                }
                            }}
                            placeholder="Ej. 99887766 (solo números)"
                            aria-invalid={Boolean(inputError)}
                            className={cn(
                                "h-9 w-full flex-1 rounded-lg border border-input bg-background px-3 font-mono text-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring",
                                inputError && fieldErrorClass,
                            )}
                        />

                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                onClick={handleSaveEntry}
                                className="h-9 cursor-pointer rounded-lg px-3 text-xs font-bold"
                            >
                                {editingIndex !== null ? (
                                    <>
                                        <Check className="mr-1 size-3.5" />
                                        Actualizar
                                    </>
                                ) : (
                                    <>
                                        <Plus className="mr-1 size-3.5" />
                                        Agregar
                                    </>
                                )}
                            </Button>

                            {editingIndex !== null && (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={resetEditor}
                                    className="size-9 cursor-pointer rounded-lg text-slate-500"
                                    title="Cancelar edición"
                                >
                                    <X className="size-4" />
                                </Button>
                            )}
                        </div>
                    </div>

                    <InputError message={inputError ?? undefined} />
                </div>
            )}
        </div>
    );
}
