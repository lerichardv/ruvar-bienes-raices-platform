import { useForm } from "@inertiajs/react";
import {
    Briefcase,
    Building2,
    CheckCircle2,
    Clock,
    FolderKanban,
    Mail,
    MapPin,
    Phone,
    Save,
    Send,
    User,
    UserCheck,
} from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import {
    formatCurrencyHnl,
    PREQUALIFICATION_STATUS_BADGE_CLASSES,
    PREQUALIFICATION_STATUS_OPTIONS,
    type PrequalificationAgentSummary,
    type PrequalificationItem,
    type PrequalificationStatusValue,
} from "./types";

interface PrequalificationDetailSheetProps {
    prequalification: PrequalificationItem | null;
    agents: PrequalificationAgentSummary[];
    canManage: boolean;
    onClose: () => void;
}

export function PrequalificationDetailSheet({
    prequalification,
    agents,
    canManage,
    onClose,
}: PrequalificationDetailSheetProps) {
    const form = useForm({
        status: (prequalification?.status ?? "pending") as PrequalificationStatusValue,
        assigned_to: prequalification?.assigned_to ? String(prequalification.assigned_to) : "",
        admin_response: prequalification?.admin_response ?? "",
    });

    const emailForm = useForm({
        status: (prequalification?.status ?? "pending") as PrequalificationStatusValue,
        admin_response: prequalification?.admin_response ?? "",
    });

    useEffect(() => {
        if (prequalification) {
            form.setData({
                status: prequalification.status,
                assigned_to: prequalification.assigned_to
                    ? String(prequalification.assigned_to)
                    : "",
                admin_response: prequalification.admin_response ?? "",
            });
            emailForm.setData({
                status: prequalification.status,
                admin_response: prequalification.admin_response ?? "",
            });
            form.clearErrors();
            emailForm.clearErrors();
        }
    }, [prequalification]);

    const handleSaveChanges = () => {
        if (!prequalification) return;

        form.transform((data) => ({
            ...data,
            assigned_to: data.assigned_to ? Number(data.assigned_to) : null,
        }));

        form.patch(`/dashboard/precalificaciones/${prequalification.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Precalificación actualizada correctamente.");
            },
            onError: () => {
                toast.error("No se pudo actualizar la precalificación.");
            },
        });
    };

    const handleSendResponse = () => {
        if (!prequalification) return;

        emailForm.transform(() => ({
            status: form.data.status,
            admin_response: form.data.admin_response,
        }));

        emailForm.post(`/dashboard/precalificaciones/${prequalification.id}/responder`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Respuesta enviada por correo al cliente.");
            },
            onError: () => {
                toast.error("Verifica que la respuesta tenga contenido válido.");
            },
        });
    };

    const customer = prequalification?.customer;
    const isBusy = form.processing || emailForm.processing;

    return (
        <Sheet open={prequalification !== null} onOpenChange={(open) => !open && onClose()}>
            <SheetContent
                side="right"
                className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
            >
                {prequalification && (
                    <>
                        <SheetHeader className="border-b px-6 py-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PREQUALIFICATION_STATUS_BADGE_CLASSES[prequalification.status]}`}
                                >
                                    {prequalification.status_label}
                                </span>

                                {prequalification.responded_at ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                        <CheckCircle2 className="size-3" />
                                        Respuesta enviada ({prequalification.responded_at})
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        <Clock className="size-3" />
                                        Sin respuesta enviada
                                    </span>
                                )}
                            </div>

                            <SheetTitle className="mt-2 text-lg font-bold">
                                {customer?.name ?? "Cliente"}
                            </SheetTitle>
                            <SheetDescription>
                                DNI:{" "}
                                <span className="font-mono font-semibold">{customer?.dni}</span> ·
                                Recibida {prequalification.created_at}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                            {/* Customer & Financial Summary */}
                            <div className="grid grid-cols-1 gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                                <div className="flex items-start gap-2.5 text-sm">
                                    <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <span className="block text-xs text-muted-foreground">
                                            Correo
                                        </span>
                                        <span className="block truncate font-medium">
                                            {customer?.email}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 text-sm">
                                    <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div>
                                        <span className="block text-xs text-muted-foreground">
                                            Teléfono
                                        </span>
                                        <span className="font-medium">{customer?.phone}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 text-sm">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div>
                                        <span className="block text-xs text-muted-foreground">
                                            Ciudad
                                        </span>
                                        <span className="font-medium">{prequalification.city}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 text-sm">
                                    {prequalification.income_type === "job" ? (
                                        <Briefcase className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    ) : (
                                        <UserCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    )}
                                    <div>
                                        <span className="block text-xs text-muted-foreground">
                                            {prequalification.income_type_label}
                                        </span>
                                        <span className="font-semibold">
                                            {formatCurrencyHnl(prequalification.income_value)}
                                        </span>
                                        {prequalification.employment_tenure && (
                                            <span className="block text-xs text-muted-foreground">
                                                Antigüedad: {prequalification.employment_tenure}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Linked Property / Project */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Inmueble / Proyecto de Interés
                                </h3>
                                <div className="flex flex-col gap-2 rounded-xl border p-3.5 text-sm">
                                    {prequalification.property && (
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <Building2 className="size-4 text-sky-500" />
                                                <span className="font-medium">
                                                    {prequalification.property.name}
                                                </span>
                                            </div>
                                            <a
                                                href={`/${prequalification.property.property_type === "local" ? "locales" : "propiedades"}/${prequalification.property.slug}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                                            >
                                                Ver ficha
                                            </a>
                                        </div>
                                    )}

                                    {prequalification.project && (
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <FolderKanban className="size-4 text-indigo-500" />
                                                <span className="font-medium">
                                                    {prequalification.project.name}
                                                </span>
                                            </div>
                                            <a
                                                href={`/proyectos/${prequalification.project.slug}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                                            >
                                                Ver proyecto
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Consolidated Customer History */}
                            {prequalification.customer_history.length > 1 && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Historial Consolidado del Cliente (Mismo DNI ·{" "}
                                        {prequalification.customer_history.length})
                                    </h3>
                                    <div className="space-y-2">
                                        {prequalification.customer_history.map((item) => (
                                            <div
                                                key={item.id}
                                                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                                                    item.id === prequalification.id
                                                        ? "border-sky-300 bg-sky-50/50 dark:border-sky-500/40 dark:bg-sky-500/10"
                                                        : "bg-background"
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <span className="block truncate font-medium">
                                                        {item.property?.name ??
                                                            item.project?.name ??
                                                            "Solicitud"}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {item.created_at}
                                                    </span>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${PREQUALIFICATION_STATUS_BADGE_CLASSES[item.status]}`}
                                                >
                                                    {item.status_label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Admin Status & Email Response */}
                            <div className="space-y-4 border-t pt-5">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Gestión y Respuesta al Cliente
                                </h3>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="preq-status"
                                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                                        >
                                            Estado
                                        </label>
                                        <select
                                            id="preq-status"
                                            value={form.data.status}
                                            disabled={!canManage || isBusy}
                                            onChange={(e) =>
                                                form.setData(
                                                    "status",
                                                    e.target.value as PrequalificationStatusValue,
                                                )
                                            }
                                            className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                                        >
                                            {PREQUALIFICATION_STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={form.errors.status} className="mt-1" />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="preq-agent"
                                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                                        >
                                            Asesor asignado
                                        </label>
                                        <div className="relative">
                                            <User className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                                            <select
                                                id="preq-agent"
                                                value={form.data.assigned_to}
                                                disabled={!canManage || isBusy}
                                                onChange={(e) =>
                                                    form.setData("assigned_to", e.target.value)
                                                }
                                                className="h-9 w-full rounded-md border bg-background pr-3 pl-8 text-sm"
                                            >
                                                <option value="">Sin asignar</option>
                                                {agents.map((agent) => (
                                                    <option key={agent.id} value={agent.id}>
                                                        {agent.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <InputError
                                            message={form.errors.assigned_to}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="preq-response"
                                        className="mb-1.5 block text-xs font-medium text-muted-foreground"
                                    >
                                        Respuesta para el cliente (se enviará por correo)
                                    </label>
                                    <textarea
                                        id="preq-response"
                                        rows={5}
                                        value={form.data.admin_response}
                                        disabled={!canManage || isBusy}
                                        onChange={(e) =>
                                            form.setData("admin_response", e.target.value)
                                        }
                                        placeholder="Escribe aquí el resultado de la precalificación, monto estimado, requisitos o próximos pasos..."
                                        className="w-full rounded-md border bg-background p-3 text-sm leading-relaxed focus:border-ring focus:outline-hidden"
                                    />
                                    <InputError
                                        message={
                                            emailForm.errors.admin_response ||
                                            form.errors.admin_response
                                        }
                                        className="mt-1"
                                    />
                                </div>

                                {prequalification.responder && prequalification.responded_at && (
                                    <p className="text-xs text-muted-foreground">
                                        Última respuesta enviada por{" "}
                                        <span className="font-medium text-foreground">
                                            {prequalification.responder.name}
                                        </span>{" "}
                                        el {prequalification.responded_at}.
                                    </p>
                                )}
                            </div>
                        </div>

                        {canManage && (
                            <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-muted/20 px-6 py-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={isBusy}
                                    onClick={handleSaveChanges}
                                >
                                    {form.processing ? (
                                        <Spinner className="mr-2 size-4" />
                                    ) : (
                                        <Save className="mr-2 size-4" />
                                    )}
                                    Guardar estado / borrador
                                </Button>

                                <Button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={handleSendResponse}
                                >
                                    {emailForm.processing ? (
                                        <Spinner className="mr-2 size-4" />
                                    ) : (
                                        <Send className="mr-2 size-4" />
                                    )}
                                    Enviar respuesta por correo
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
