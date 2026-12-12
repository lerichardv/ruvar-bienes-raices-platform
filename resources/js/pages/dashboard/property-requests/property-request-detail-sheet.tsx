import { useForm } from "@inertiajs/react";
import {
    AlertCircle,
    Building2,
    CalendarClock,
    Clock,
    Mail,
    MapPin,
    MessageCircle,
    MessageSquarePlus,
    Phone,
    Save,
    StickyNote,
    UserCheck,
    Users,
} from "lucide-react";
import { type FormEvent, useEffect } from "react";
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
import { sanitizePhoneDigits } from "@/lib/whatsapp";
import {
    CHANNEL_BADGE_CLASSES,
    FOLLOW_UP_CHANNEL_OPTIONS,
    type FollowUpChannelValue,
    type PropertyRequestAgentSummary,
    type PropertyRequestItem,
    type PropertyRequestStatusValue,
    STATUS_BADGE_CLASSES,
    STATUS_DOT_CLASSES,
    STATUS_OPTIONS,
} from "./types";

interface PropertyRequestDetailSheetProps {
    requestItem: PropertyRequestItem | null;
    agents: PropertyRequestAgentSummary[];
    canManage: boolean;
    onOpenChange: (open: boolean) => void;
    onOpenEmail: (requestItem: PropertyRequestItem) => void;
}

export function buildCustomerWhatsAppHref(item: PropertyRequestItem): string | null {
    const digits = sanitizePhoneDigits(item.phone);
    if (digits.length === 0) {
        return null;
    }

    const op = item.listing_type === "sale" ? "vender" : "alquilar";
    const text = `Hola ${item.name}, te saludamos de RUVAR Bienes Raíces. Recibimos tu solicitud para ${op} tu ${item.property_type_label.toLowerCase()} en ${item.location} y nos gustaría brindarte asesoría personalizada.`;

    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function getChannelIcon(channel: FollowUpChannelValue) {
    switch (channel) {
        case "call":
            return <Phone className="size-3.5" />;
        case "whatsapp":
            return <MessageCircle className="size-3.5" />;
        case "email":
            return <Mail className="size-3.5" />;
        case "meeting":
            return <Users className="size-3.5" />;
        default:
            return <StickyNote className="size-3.5" />;
    }
}

export function PropertyRequestDetailSheet({
    requestItem,
    agents,
    canManage,
    onOpenChange,
    onOpenEmail,
}: PropertyRequestDetailSheetProps) {
    const updateForm = useForm({
        status: (requestItem?.status ?? "new") as PropertyRequestStatusValue,
        assigned_to: requestItem?.assigned_to ? String(requestItem.assigned_to) : "none",
        next_follow_up_at: requestItem?.next_follow_up_at_input ?? "",
    });

    const followUpForm = useForm({
        channel: "call" as Exclude<FollowUpChannelValue, "email">,
        notes: "",
        status: "",
        next_follow_up_at: "",
    });

    useEffect(() => {
        if (requestItem) {
            updateForm.setData({
                status: requestItem.status,
                assigned_to: requestItem.assigned_to ? String(requestItem.assigned_to) : "none",
                next_follow_up_at: requestItem.next_follow_up_at_input ?? "",
            });
            updateForm.clearErrors();
        }
    }, [
        requestItem?.id,
        requestItem?.status,
        requestItem?.assigned_to,
        requestItem?.next_follow_up_at_input,
    ]);

    useEffect(() => {
        followUpForm.reset();
        followUpForm.clearErrors();
    }, [requestItem?.id]);

    const handleSaveManagement = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!requestItem || !canManage) {
            return;
        }

        updateForm.patch(`/dashboard/solicitudes/${requestItem.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Estado y seguimiento actualizados.");
            },
            onError: () => {
                toast.error("No se pudieron guardar los cambios.");
            },
        });
    };

    const handleAddFollowUp = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!requestItem || !canManage) {
            return;
        }

        followUpForm.post(`/dashboard/solicitudes/${requestItem.id}/seguimientos`, {
            preserveScroll: true,
            onSuccess: () => {
                followUpForm.reset();
                toast.success("Seguimiento registrado en el historial.");
            },
            onError: () => {
                toast.error("Revisa los campos del seguimiento.");
            },
        });
    };

    const whatsappHref = requestItem ? buildCustomerWhatsAppHref(requestItem) : null;

    return (
        <Sheet open={Boolean(requestItem)} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col overflow-y-auto bg-white p-6 sm:max-w-2xl sm:p-8 lg:max-w-3xl dark:bg-[#0d1627]"
            >
                {requestItem && (
                    <div className="space-y-6">
                        {/* Header */}
                        <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE_CLASSES[requestItem.status]}`}
                                >
                                    <span
                                        className={`size-1.5 rounded-full ${STATUS_DOT_CLASSES[requestItem.status]}`}
                                    />
                                    {requestItem.status_label}
                                </span>

                                <span
                                    className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                        requestItem.listing_type === "sale"
                                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                            : "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                    }`}
                                >
                                    {requestItem.listing_type_label}
                                </span>

                                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    <Building2 className="size-3" />
                                    {requestItem.property_type_label}
                                </span>

                                {requestItem.is_follow_up_overdue && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                                        <AlertCircle className="size-3" />
                                        Seguimiento vencido
                                    </span>
                                )}
                            </div>

                            <SheetTitle className="mt-2 text-xl font-black tracking-tight text-[#0b1a30] dark:text-white">
                                {requestItem.name}
                            </SheetTitle>

                            <SheetDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-3.5 text-slate-400" />
                                    <span>{requestItem.location}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="size-3.5 text-slate-400" />
                                    <span>Recibida {requestItem.created_at}</span>
                                </span>
                            </SheetDescription>
                        </SheetHeader>

                        {/* Quick Contact Actions */}
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#080d16]">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Contacto Directo con el Propietario
                                </span>
                                {requestItem.last_contacted_at && (
                                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        Último contacto: {requestItem.last_contacted_at}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                {whatsappHref && (
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                                    >
                                        <MessageCircle className="size-4" />
                                        <span>WhatsApp</span>
                                    </a>
                                )}

                                <a
                                    href={`tel:${requestItem.phone}`}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 shadow-xs transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-100 dark:hover:bg-slate-800"
                                >
                                    <Phone className="size-4 text-blue-600 dark:text-blue-400" />
                                    <span className="truncate">{requestItem.phone}</span>
                                </a>

                                {canManage ? (
                                    <button
                                        type="button"
                                        onClick={() => onOpenEmail(requestItem)}
                                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0b1a30] px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#132645] dark:bg-sky-400 dark:text-[#060b16] dark:hover:bg-sky-300"
                                    >
                                        <Mail className="size-4" />
                                        <span>Enviar Correo</span>
                                    </button>
                                ) : (
                                    <a
                                        href={`mailto:${requestItem.email}`}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 shadow-xs transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-100 dark:hover:bg-slate-800"
                                    >
                                        <Mail className="size-4 text-violet-600 dark:text-violet-400" />
                                        <span>Correo</span>
                                    </a>
                                )}
                            </div>

                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                                <span>
                                    <strong className="font-semibold text-slate-500 dark:text-slate-400">
                                        Email:
                                    </strong>{" "}
                                    {requestItem.email}
                                </span>
                                <span>
                                    <strong className="font-semibold text-slate-500 dark:text-slate-400">
                                        Teléfono:
                                    </strong>{" "}
                                    {requestItem.phone}
                                </span>
                            </div>
                        </div>

                        {/* Property Submission Message */}
                        <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-[#0b1322]">
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Detalles de la Propiedad Enviados
                            </h3>
                            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                                        Tipo de Inmueble
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        {requestItem.property_type_label}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                                        Operación
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        {requestItem.listing_type_label}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                                        Zona / Ubicación
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        {requestItem.location}
                                    </span>
                                </div>
                            </div>
                            <div className="border-t border-slate-100 pt-3 dark:border-white/5">
                                <span className="block text-[10px] font-bold uppercase text-slate-400">
                                    Mensaje del Propietario
                                </span>
                                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                    {requestItem.message ||
                                        "El propietario no incluyó un mensaje adicional."}
                                </p>
                            </div>
                        </div>

                        {/* Lead Status, Assignment & Reminder */}
                        {canManage && (
                            <form
                                onSubmit={handleSaveManagement}
                                className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-[#0b1322]"
                            >
                                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    <UserCheck className="size-4 text-sky-600 dark:text-sky-400" />
                                    <span>Gestión Comercial</span>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="space-y-1">
                                        <label
                                            htmlFor="manage-status"
                                            className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                        >
                                            Estado
                                        </label>
                                        <select
                                            id="manage-status"
                                            value={updateForm.data.status}
                                            onChange={(e) =>
                                                updateForm.setData(
                                                    "status",
                                                    e.target.value as PropertyRequestStatusValue,
                                                )
                                            }
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white"
                                        >
                                            {STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={updateForm.errors.status} />
                                    </div>

                                    <div className="space-y-1">
                                        <label
                                            htmlFor="manage-agent"
                                            className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                        >
                                            Asesor Responsable
                                        </label>
                                        <select
                                            id="manage-agent"
                                            value={updateForm.data.assigned_to}
                                            onChange={(e) =>
                                                updateForm.setData("assigned_to", e.target.value)
                                            }
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white"
                                        >
                                            <option value="none">Sin asignar</option>
                                            {agents.map((agent) => (
                                                <option key={agent.id} value={String(agent.id)}>
                                                    {agent.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={updateForm.errors.assigned_to} />
                                    </div>

                                    <div className="space-y-1">
                                        <label
                                            htmlFor="manage-next-follow-up"
                                            className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                        >
                                            Próximo Seguimiento
                                        </label>
                                        <input
                                            id="manage-next-follow-up"
                                            type="datetime-local"
                                            value={updateForm.data.next_follow_up_at}
                                            onChange={(e) =>
                                                updateForm.setData(
                                                    "next_follow_up_at",
                                                    e.target.value,
                                                )
                                            }
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white"
                                        />
                                        <InputError message={updateForm.errors.next_follow_up_at} />
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={updateForm.processing}
                                        className="cursor-pointer rounded-xl bg-[#0b1a30] text-white hover:bg-[#132645] dark:bg-sky-400 dark:text-[#060b16] dark:hover:bg-sky-300"
                                    >
                                        {updateForm.processing ? (
                                            <Spinner className="size-3.5" />
                                        ) : (
                                            <Save className="size-3.5" />
                                        )}
                                        <span>Guardar Cambios</span>
                                    </Button>
                                </div>
                            </form>
                        )}

                        {/* Follow-Up Registration Form + Chronological Timeline */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    <CalendarClock className="size-4 text-sky-600 dark:text-sky-400" />
                                    <span>
                                        Historial de Seguimiento ({requestItem.follow_ups.length})
                                    </span>
                                </h3>
                            </div>

                            {canManage && (
                                <form
                                    onSubmit={handleAddFollowUp}
                                    className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#080d16]"
                                >
                                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        <MessageSquarePlus className="size-3.5" />
                                        <span>Registrar Nuevo Seguimiento</span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <label
                                                htmlFor="followup-channel"
                                                className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                            >
                                                Canal
                                            </label>
                                            <select
                                                id="followup-channel"
                                                value={followUpForm.data.channel}
                                                onChange={(e) =>
                                                    followUpForm.setData(
                                                        "channel",
                                                        e.target.value as Exclude<
                                                            FollowUpChannelValue,
                                                            "email"
                                                        >,
                                                    )
                                                }
                                                className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#0d1627] dark:text-white"
                                            >
                                                {FOLLOW_UP_CHANNEL_OPTIONS.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={followUpForm.errors.channel} />
                                        </div>

                                        <div className="space-y-1">
                                            <label
                                                htmlFor="followup-next-date"
                                                className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                            >
                                                Reprogramar Seguimiento (opcional)
                                            </label>
                                            <input
                                                id="followup-next-date"
                                                type="datetime-local"
                                                value={followUpForm.data.next_follow_up_at}
                                                onChange={(e) =>
                                                    followUpForm.setData(
                                                        "next_follow_up_at",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#0d1627] dark:text-white"
                                            />
                                            <InputError
                                                message={followUpForm.errors.next_follow_up_at}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label
                                            htmlFor="followup-notes"
                                            className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400"
                                        >
                                            Notas del Seguimiento
                                        </label>
                                        <textarea
                                            id="followup-notes"
                                            rows={3}
                                            placeholder="Resume la llamada, conversación por WhatsApp, visita acordada o próximos pasos..."
                                            value={followUpForm.data.notes}
                                            onChange={(e) =>
                                                followUpForm.setData("notes", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:outline-hidden dark:border-white/10 dark:bg-[#0d1627] dark:text-white"
                                            required
                                        />
                                        <InputError message={followUpForm.errors.notes} />
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={followUpForm.processing}
                                            className="cursor-pointer rounded-xl bg-[#0b1a30] text-white hover:bg-[#132645] dark:bg-sky-400 dark:text-[#060b16] dark:hover:bg-sky-300"
                                        >
                                            {followUpForm.processing ? (
                                                <Spinner className="size-3.5" />
                                            ) : (
                                                <MessageSquarePlus className="size-3.5" />
                                            )}
                                            <span>Agregar Seguimiento</span>
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {/* Timeline */}
                            {requestItem.follow_ups.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                                    Aún no hay seguimientos registrados para este cliente.
                                </div>
                            ) : (
                                <ol className="space-y-3">
                                    {requestItem.follow_ups.map((item) => (
                                        <li
                                            key={item.id}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-[#0b1322]"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ${CHANNEL_BADGE_CLASSES[item.channel]}`}
                                                    >
                                                        {getChannelIcon(item.channel)}
                                                        <span>{item.channel_label}</span>
                                                    </span>
                                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                        {item.author?.name ?? "Sistema"}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-400">
                                                    {item.contacted_at}
                                                </span>
                                            </div>

                                            {item.subject && (
                                                <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                                                    Asunto: {item.subject}
                                                </p>
                                            )}

                                            <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                                {item.notes}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
