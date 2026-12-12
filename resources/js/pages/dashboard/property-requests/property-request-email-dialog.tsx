import { useForm } from "@inertiajs/react";
import { ExternalLink, Mail, Send } from "lucide-react";
import { type FormEvent, useEffect } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { PropertyRequestItem } from "./types";

interface PropertyRequestEmailDialogProps {
    requestItem: PropertyRequestItem | null;
    onOpenChange: (open: boolean) => void;
}

function buildDefaultSubject(item: PropertyRequestItem): string {
    const op = item.listing_type === "sale" ? "venta" : "alquiler";
    return `Seguimiento sobre ${op} de tu ${item.property_type_label.toLowerCase()} en ${item.location} — RUVAR Bienes Raíces`;
}

function buildDefaultBody(item: PropertyRequestItem): string {
    const op = item.listing_type === "sale" ? "vender" : "alquilar";
    return `Gracias por contactarnos para ${op} tu ${item.property_type_label.toLowerCase()} ubicada en ${item.location}.\n\nHemos revisado tu solicitud y nos encantaría coordinar una breve llamada o visita para conocer más detalles del inmueble y presentarte nuestra estrategia de comercialización.\n\n¿Qué día y horario te resulta más conveniente para conversar?`;
}

export function PropertyRequestEmailDialog({
    requestItem,
    onOpenChange,
}: PropertyRequestEmailDialogProps) {
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        subject: "",
        body: "",
    });

    useEffect(() => {
        if (requestItem) {
            setData({
                subject: buildDefaultSubject(requestItem),
                body: buildDefaultBody(requestItem),
            });
            clearErrors();
        }
    }, [requestItem?.id]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!requestItem) {
            return;
        }

        post(`/dashboard/solicitudes/${requestItem.id}/correo`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Correo enviado al cliente y registrado en el seguimiento.");
                onOpenChange(false);
            },
            onError: () => {
                toast.error("No se pudo enviar el correo. Revisa los campos.");
            },
        });
    };

    const mailtoFallback = requestItem
        ? `mailto:${requestItem.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`
        : "#";

    return (
        <Dialog open={Boolean(requestItem)} onOpenChange={onOpenChange}>
            <DialogContent className="bg-white sm:max-w-xl dark:border-white/10 dark:bg-[#0d1627]">
                {requestItem && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                                <Mail className="size-4" />
                                <span>Enviar Correo Electrónico</span>
                            </div>
                            <DialogTitle className="text-lg font-black text-[#0b1a30] dark:text-white">
                                Contactar a {requestItem.name}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                                Destinatario:{" "}
                                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                                    {requestItem.email}
                                </strong>{" "}
                                · El mensaje se enviará con la plantilla de RUVAR y quedará
                                registrado automáticamente en el historial de seguimiento.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="email-subject"
                                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                            >
                                Asunto
                            </label>
                            <input
                                id="email-subject"
                                type="text"
                                value={data.subject}
                                onChange={(e) => setData("subject", e.target.value)}
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                                required
                            />
                            <InputError message={errors.subject} />
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="email-body"
                                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                            >
                                Mensaje
                            </label>
                            <textarea
                                id="email-body"
                                rows={7}
                                value={data.body}
                                onChange={(e) => setData("body", e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                                required
                            />
                            <InputError message={errors.body} />
                        </div>

                        <DialogFooter className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                            <a
                                href={mailtoFallback}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                                <ExternalLink className="size-3.5" />
                                <span>Abrir en cliente de correo</span>
                            </a>

                            <div className="flex items-center justify-end gap-2">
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
                                            <span>Enviando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send className="size-4" />
                                            <span>Enviar Correo</span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
