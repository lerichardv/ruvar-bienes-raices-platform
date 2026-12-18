import { useForm } from "@inertiajs/react";
import { ExternalLink, FileText, FileUp, ImagePlus, Lock, Save, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { validateImageFileSize } from "@/lib/media-upload";
import type { WhatsAppNumberConfig } from "@/types/auth";
import type { SettingItem } from "./types";
import { WhatsAppNumbersField } from "./whatsapp-numbers-field";

interface SettingFieldCardProps {
    setting: SettingItem;
    canManage: boolean;
}

interface SettingUpdateForm {
    value: string;
    file: File | null;
    clear_file: boolean;
}

function resolveInitialTextValue(setting: SettingItem): string {
    if (setting.type === "boolean") {
        return setting.resolved_value === true ? "1" : "0";
    }

    if (setting.type === "object") {
        if (setting.meta?.input_type === "whatsapp_numbers") {
            return Array.isArray(setting.resolved_value)
                ? JSON.stringify(setting.resolved_value)
                : (setting.value ?? "[]");
        }
        return setting.formatted_object_value ?? setting.value ?? "{}";
    }

    return setting.value ?? "";
}

function parseWhatsAppNumbers(setting: SettingItem): WhatsAppNumberConfig[] {
    const raw = setting.resolved_value;
    if (!Array.isArray(raw)) {
        return [];
    }

    return raw.filter(
        (item): item is WhatsAppNumberConfig =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as WhatsAppNumberConfig).country_code === "string" &&
            typeof (item as WhatsAppNumberConfig).number === "string",
    );
}

export function SettingFieldCard({ setting, canManage }: SettingFieldCardProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(setting.file_url);
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [whatsappNumbers, setWhatsappNumbers] = useState<WhatsAppNumberConfig[]>(() =>
        parseWhatsAppNumbers(setting),
    );
    const [objectRecord, setObjectRecord] = useState<Record<string, string>>(() => {
        if (
            setting.type === "object" &&
            setting.resolved_value !== null &&
            typeof setting.resolved_value === "object" &&
            !Array.isArray(setting.resolved_value)
        ) {
            const entries: Record<string, string> = {};
            for (const [k, v] of Object.entries(
                setting.resolved_value as Record<string, unknown>,
            )) {
                entries[k] = v !== null && v !== undefined ? String(v) : "";
            }
            return entries;
        }
        return {};
    });

    const { data, setData, post, transform, processing, errors, clearErrors } =
        useForm<SettingUpdateForm>({
            value: resolveInitialTextValue(setting),
            file: null,
            clear_file: false,
        });

    useEffect(() => {
        clearErrors();
        setJsonError(null);
        setWhatsappNumbers(parseWhatsAppNumbers(setting));
        setData({
            value: resolveInitialTextValue(setting),
            file: null,
            clear_file: false,
        });
        setPreviewUrl(setting.file_url);
    }, [setting]);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFileSelect = (files: FileList | null) => {
        const selected = files?.[0] ?? null;
        if (!selected) {
            return;
        }

        if (setting.type === "image") {
            const error = validateImageFileSize(selected);
            if (error) {
                toast.error(error);
                return;
            }
        }

        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }

        setData("file", selected);
        setData("clear_file", false);
        if (setting.type === "image") {
            setPreviewUrl(URL.createObjectURL(selected));
        }
    };

    const handleClearFile = () => {
        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }
        setData("file", null);
        setData("clear_file", true);
        setPreviewUrl(null);
    };

    const handleObjectFieldChange = (fieldKey: string, fieldVal: string) => {
        const next = { ...objectRecord, [fieldKey]: fieldVal };
        setObjectRecord(next);
        setData("value", JSON.stringify(next, null, 2));
        setJsonError(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!canManage) {
            return;
        }

        if (setting.type === "object" && !setting.meta?.fields?.length) {
            const trimmed = data.value.trim();
            if (trimmed !== "") {
                try {
                    const parsed: unknown = JSON.parse(trimmed);
                    if (typeof parsed !== "object" || parsed === null) {
                        setJsonError("El valor debe ser un objeto JSON válido.");
                        return;
                    }
                } catch {
                    setJsonError("Sintaxis JSON inválida. Revisa comillas y llaves.");
                    return;
                }
            }
        }

        setJsonError(null);

        transform((current) => ({
            ...current,
            _method: "put",
            clear_file: current.clear_file ? "1" : "0",
        }));

        post(`/dashboard/configuracion/${setting.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`«${setting.label}» actualizado correctamente.`);
            },
            onError: () => {
                toast.error(`No se pudo guardar «${setting.label}».`);
            },
        });
    };

    const inputId = `setting-${setting.key}`;
    const isBoolChecked = data.value === "1" || data.value === "true";
    const metaFields = Array.isArray(setting.meta?.fields) ? setting.meta.fields : [];

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-white/10 dark:bg-[#0d1627]"
        >
            <div className="space-y-4">
                {/* Immutable Metadata Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <Label
                            htmlFor={inputId}
                            className="text-sm font-extrabold text-[#0b1a30] dark:text-white"
                        >
                            {setting.label}
                        </Label>
                        {setting.description && (
                            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {setting.description}
                            </p>
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                        <span
                            title="Clave definida desde seeder (no editable)"
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200"
                        >
                            <Lock className="size-2.5 text-slate-400" />
                            <span>{setting.key}</span>
                        </span>
                        <span className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-bold uppercase text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300">
                            {setting.type_label}
                        </span>
                    </div>
                </div>

                {/* Typed Input Renderer */}
                <div className="space-y-2">
                    {setting.type === "string" && (
                        <Input
                            id={inputId}
                            type={
                                typeof setting.meta?.input_type === "string"
                                    ? setting.meta.input_type
                                    : "text"
                            }
                            value={data.value}
                            disabled={!canManage}
                            onChange={(e) => setData("value", e.target.value)}
                            placeholder={
                                typeof setting.meta?.placeholder === "string"
                                    ? setting.meta.placeholder
                                    : ""
                            }
                            className="rounded-xl"
                        />
                    )}

                    {setting.type === "int" && (
                        <Input
                            id={inputId}
                            type="number"
                            step={1}
                            value={data.value}
                            disabled={!canManage}
                            onChange={(e) => setData("value", e.target.value)}
                            placeholder={
                                typeof setting.meta?.placeholder === "string"
                                    ? setting.meta.placeholder
                                    : "0"
                            }
                            className="rounded-xl tabular-nums"
                        />
                    )}

                    {setting.type === "text" && (
                        <textarea
                            id={inputId}
                            rows={4}
                            value={data.value}
                            disabled={!canManage}
                            onChange={(e) => setData("value", e.target.value)}
                            placeholder={
                                typeof setting.meta?.placeholder === "string"
                                    ? setting.meta.placeholder
                                    : ""
                            }
                            className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
                        />
                    )}

                    {setting.type === "boolean" && (
                        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-slate-900/40">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                {isBoolChecked ? "Habilitado" : "Deshabilitado"}
                            </span>
                            <Switch
                                id={inputId}
                                checked={isBoolChecked}
                                disabled={!canManage}
                                onCheckedChange={(checked) => setData("value", checked ? "1" : "0")}
                            />
                        </div>
                    )}

                    {setting.type === "object" &&
                        (setting.meta?.input_type === "whatsapp_numbers" ? (
                            <WhatsAppNumbersField
                                items={whatsappNumbers}
                                canManage={canManage}
                                onChange={(nextItems) => {
                                    setWhatsappNumbers(nextItems);
                                    setData("value", JSON.stringify(nextItems));
                                    setJsonError(null);
                                }}
                            />
                        ) : metaFields.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 sm:grid-cols-2 dark:border-white/10 dark:bg-slate-900/30">
                                {metaFields.map((field) => (
                                    <div key={field.key} className="space-y-1">
                                        <Label
                                            htmlFor={`${inputId}-${field.key}`}
                                            className="text-[11px] font-bold text-slate-600 dark:text-slate-300"
                                        >
                                            {field.label}
                                        </Label>
                                        <Input
                                            id={`${inputId}-${field.key}`}
                                            value={objectRecord[field.key] ?? ""}
                                            disabled={!canManage}
                                            onChange={(e) =>
                                                handleObjectFieldChange(field.key, e.target.value)
                                            }
                                            placeholder={field.placeholder ?? ""}
                                            className="h-9 rounded-lg text-xs"
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <textarea
                                id={inputId}
                                rows={5}
                                value={data.value}
                                disabled={!canManage}
                                onChange={(e) => {
                                    setData("value", e.target.value);
                                    setJsonError(null);
                                }}
                                className="w-full rounded-xl border border-input bg-slate-950/5 px-3 py-2 font-mono text-xs shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60 dark:bg-slate-950/60"
                            />
                        ))}

                    {setting.type === "image" && (
                        <div className="space-y-3">
                            <label
                                htmlFor={canManage ? inputId : undefined}
                                className={`group relative flex aspect-[16/7] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition-colors dark:border-white/15 dark:bg-slate-950/50 ${
                                    canManage
                                        ? "cursor-pointer hover:border-[#0b1a30] dark:hover:border-sky-400"
                                        : "cursor-default opacity-75"
                                }`}
                            >
                                {previewUrl ? (
                                    <>
                                        <img
                                            src={previewUrl}
                                            alt={setting.label}
                                            className="size-full object-contain p-2"
                                        />
                                        {canManage && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity group-hover:opacity-100">
                                                <span className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-900">
                                                    <ImagePlus className="size-4" />
                                                    Reemplazar imagen
                                                </span>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center gap-1.5 p-4 text-center">
                                        <ImagePlus className="size-6 text-slate-400" />
                                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            Seleccionar imagen (JPG, PNG o WebP)
                                        </span>
                                    </div>
                                )}
                                <input
                                    id={inputId}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    disabled={!canManage}
                                    onChange={(e) => handleFileSelect(e.target.files)}
                                    className="sr-only"
                                />
                            </label>

                            {canManage && (previewUrl || data.file) && (
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span className="truncate">
                                        {data.file?.name ??
                                            setting.original_name ??
                                            "Imagen cargada"}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleClearFile}
                                        className="inline-flex items-center gap-1 font-semibold text-red-500 hover:underline"
                                    >
                                        <Trash2 className="size-3.5" />
                                        Quitar
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {setting.type === "file" && (
                        <div className="space-y-2.5">
                            <label
                                htmlFor={canManage ? inputId : undefined}
                                className={`flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 transition-colors dark:border-white/15 dark:bg-slate-950/50 ${
                                    canManage
                                        ? "cursor-pointer hover:border-[#0b1a30] dark:hover:border-sky-400"
                                        : "cursor-default opacity-75"
                                }`}
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                                        <FileUp className="size-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                                            {data.file?.name ??
                                                (!data.clear_file && setting.original_name) ??
                                                "Seleccionar archivo..."}
                                        </p>
                                        <p className="text-[11px] text-slate-400">Máximo 10 MB</p>
                                    </div>
                                </div>
                                {canManage && (
                                    <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200">
                                        Examinar
                                    </span>
                                )}
                                <input
                                    id={inputId}
                                    type="file"
                                    disabled={!canManage}
                                    onChange={(e) => handleFileSelect(e.target.files)}
                                    className="sr-only"
                                />
                            </label>

                            {!data.clear_file && (setting.file_url || data.file) && (
                                <div className="flex items-center justify-between text-xs">
                                    {setting.file_url && !data.file ? (
                                        <a
                                            href={setting.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 font-semibold text-sky-600 hover:underline dark:text-sky-400"
                                        >
                                            <FileText className="size-3.5" />
                                            <span>Ver archivo actual</span>
                                            <ExternalLink className="size-3" />
                                        </a>
                                    ) : (
                                        <span className="text-slate-500">
                                            Archivo listo para guardar
                                        </span>
                                    )}
                                    {canManage && (
                                        <button
                                            type="button"
                                            onClick={handleClearFile}
                                            className="inline-flex items-center gap-1 font-semibold text-red-500 hover:underline"
                                        >
                                            <Trash2 className="size-3.5" />
                                            Quitar
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {(errors.value || errors.file || jsonError) && (
                        <p className="text-xs font-medium text-red-500">
                            {jsonError || errors.value || errors.file}
                        </p>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-white/10">
                <span className="text-[11px] text-slate-400">
                    Actualizado: {setting.updated_at}
                </span>

                {canManage && (
                    <Button
                        type="submit"
                        size="sm"
                        disabled={processing}
                        className="h-9 rounded-xl bg-[#0b1a30] px-4 text-xs font-bold text-white hover:bg-[#15233c] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    >
                        {processing ? (
                            <Spinner className="mr-1.5 size-3.5" />
                        ) : (
                            <Save className="mr-1.5 size-3.5" />
                        )}
                        Guardar
                    </Button>
                )}
            </div>
        </form>
    );
}
