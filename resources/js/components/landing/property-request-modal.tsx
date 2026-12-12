import { useForm } from "@inertiajs/react";
import { Building2, CheckCircle2, Home, KeyRound, Send } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { RuvarBadge, RuvarButton } from "@/components/public";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

export const PROPERTY_SUBMISSION_TYPES = [
    { value: "house", label: "Casa" },
    { value: "apartment", label: "Apartamento" },
    { value: "land", label: "Terreno / Lote" },
    { value: "commercial", label: "Local Comercial" },
    { value: "office", label: "Oficina" },
    { value: "warehouse", label: "Bodega" },
    { value: "other", label: "Otro" },
] as const;

interface PropertyRequestModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function PropertyRequestModal({ open, onOpenChange }: PropertyRequestModalProps) {
    const [submittedSuccess, setSubmittedSuccess] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        property_type: "house",
        listing_type: "sale" as "sale" | "rent",
        name: "",
        phone: "",
        email: "",
        location: "",
        message: "",
        website: "",
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setSubmittedSuccess(false);
            clearErrors();
        }
        onOpenChange(nextOpen);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post("/solicitudes-propiedad", {
            preserveScroll: true,
            onSuccess: () => {
                setSubmittedSuccess(true);
                reset();
                toast.success(
                    "Solicitud enviada correctamente. Nuestro equipo te contactará pronto.",
                );
            },
            onError: () => {
                toast.error("Revisa los campos del formulario e intenta nuevamente.");
            },
        });
    };

    const fieldClass =
        "h-12 w-full rounded-sm border border-white/15 bg-[#060b16] px-4 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-sky-400 focus:outline-hidden";

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark max-h-[92vh] overflow-y-auto border-white/15 bg-[#091224] p-6 text-slate-100 shadow-2xl shadow-black/80 sm:max-w-2xl sm:p-8 md:max-w-3xl lg:p-10"
            >
                {submittedSuccess ? (
                    <div className="flex flex-col items-center py-6 text-center">
                        <div className="flex size-14 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                            <CheckCircle2 className="size-7" />
                        </div>
                        <DialogHeader className="mt-5 items-center text-center">
                            <DialogTitle className="text-2xl font-bold uppercase tracking-tight text-white">
                                ¡Solicitud Recibida!
                            </DialogTitle>
                            <DialogDescription className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                                Gracias por confiar en RUVAR Bienes Raíces. Un asesor inmobiliario
                                revisará los detalles de tu propiedad y se pondrá en contacto
                                contigo muy pronto.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                            <RuvarButton
                                variant="primary"
                                size="md"
                                onClick={() => handleOpenChange(false)}
                            >
                                <span>Entendido</span>
                            </RuvarButton>
                            <RuvarButton
                                variant="outline"
                                size="md"
                                onClick={() => setSubmittedSuccess(false)}
                            >
                                <span>Enviar Otra Propiedad</span>
                            </RuvarButton>
                        </div>
                    </div>
                ) : (
                    <>
                        <DialogHeader className="space-y-3 text-left">
                            <RuvarBadge tone="sky" className="w-fit">
                                <Building2 className="size-3.5" />
                                <span>Publica con RUVAR</span>
                            </RuvarBadge>
                            <DialogTitle className="text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                                Vende o Alquila tu Propiedad
                            </DialogTitle>
                            <DialogDescription className="text-sm leading-relaxed text-slate-400 sm:text-base">
                                Comparte los datos básicos de tu inmueble y nuestro equipo asesor te
                                acompañará en todo el proceso de comercialización.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="mt-3 space-y-5" noValidate>
                            {/* Honeypot anti-spam field */}
                            <div className="hidden" aria-hidden="true">
                                <label htmlFor="pr-website">Sitio web</label>
                                <input
                                    id="pr-website"
                                    type="text"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={data.website}
                                    onChange={(e) => setData("website", e.target.value)}
                                />
                            </div>

                            {/* Operation Toggle + Property Type */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                                        Operación <span className="text-sky-400">*</span>
                                    </span>
                                    <div
                                        role="radiogroup"
                                        aria-label="Tipo de operación"
                                        className="grid grid-cols-2 gap-1.5 rounded-sm border border-white/15 bg-[#060b16] p-1"
                                    >
                                        {[
                                            { value: "sale" as const, label: "Venta", icon: Home },
                                            {
                                                value: "rent" as const,
                                                label: "Alquiler",
                                                icon: KeyRound,
                                            },
                                        ].map((option) => {
                                            const Icon = option.icon;
                                            const isSelected = data.listing_type === option.value;

                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={isSelected}
                                                    onClick={() =>
                                                        setData("listing_type", option.value)
                                                    }
                                                    className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xs text-xs font-extrabold uppercase tracking-wider transition-colors ${
                                                        isSelected
                                                            ? "bg-white text-[#060b16]"
                                                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                                                    }`}
                                                >
                                                    <Icon className="size-3.5" aria-hidden="true" />
                                                    <span>{option.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <InputError
                                        message={errors.listing_type}
                                        className="text-rose-400"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="pr-property-type"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                    >
                                        Tipo de Inmueble <span className="text-sky-400">*</span>
                                    </label>
                                    <select
                                        id="pr-property-type"
                                        name="property_type"
                                        value={data.property_type}
                                        onChange={(e) => setData("property_type", e.target.value)}
                                        aria-invalid={Boolean(errors.property_type)}
                                        className={fieldClass}
                                        required
                                    >
                                        {PROPERTY_SUBMISSION_TYPES.map((item) => (
                                            <option key={item.value} value={item.value}>
                                                {item.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.property_type}
                                        className="text-rose-400"
                                    />
                                </div>
                            </div>

                            {/* Name & Phone */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="pr-name"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                    >
                                        Nombre Completo <span className="text-sky-400">*</span>
                                    </label>
                                    <input
                                        id="pr-name"
                                        type="text"
                                        name="name"
                                        autoComplete="name"
                                        placeholder="Ej. María Fernanda López"
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        aria-invalid={Boolean(errors.name)}
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.name} className="text-rose-400" />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="pr-phone"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                    >
                                        Teléfono / WhatsApp <span className="text-sky-400">*</span>
                                    </label>
                                    <input
                                        id="pr-phone"
                                        type="tel"
                                        name="phone"
                                        autoComplete="tel"
                                        placeholder="Ej. +504 9999-9999"
                                        value={data.phone}
                                        onChange={(e) => setData("phone", e.target.value)}
                                        aria-invalid={Boolean(errors.phone)}
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.phone} className="text-rose-400" />
                                </div>
                            </div>

                            {/* Email & Zone */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="pr-email"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                    >
                                        Correo Electrónico <span className="text-sky-400">*</span>
                                    </label>
                                    <input
                                        id="pr-email"
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        placeholder="correo@ejemplo.com"
                                        value={data.email}
                                        onChange={(e) => setData("email", e.target.value)}
                                        aria-invalid={Boolean(errors.email)}
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.email} className="text-rose-400" />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="pr-location"
                                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                    >
                                        Zona de la Propiedad <span className="text-sky-400">*</span>
                                    </label>
                                    <input
                                        id="pr-location"
                                        type="text"
                                        name="location"
                                        placeholder="Ej. Lomas del Guijarro, Tegucigalpa"
                                        value={data.location}
                                        onChange={(e) => setData("location", e.target.value)}
                                        aria-invalid={Boolean(errors.location)}
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError
                                        message={errors.location}
                                        className="text-rose-400"
                                    />
                                </div>
                            </div>

                            {/* Optional Message */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="pr-message"
                                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-300"
                                >
                                    Mensaje{" "}
                                    <span className="font-medium normal-case text-slate-500">
                                        (opcional)
                                    </span>
                                </label>
                                <textarea
                                    id="pr-message"
                                    name="message"
                                    rows={4}
                                    placeholder="Cuéntanos brevemente sobre tu propiedad (precio estimado, dimensiones, habitaciones, disponibilidad...)"
                                    value={data.message}
                                    onChange={(e) => setData("message", e.target.value)}
                                    aria-invalid={Boolean(errors.message)}
                                    className="w-full rounded-sm border border-white/15 bg-[#060b16] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-sky-400 focus:outline-hidden"
                                />
                                <InputError message={errors.message} className="text-rose-400" />
                            </div>

                            {/* Footer Actions */}
                            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                                <RuvarButton
                                    type="button"
                                    variant="subtle"
                                    size="md"
                                    onClick={() => handleOpenChange(false)}
                                    disabled={processing}
                                >
                                    <span>Cancelar</span>
                                </RuvarButton>
                                <RuvarButton
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <Spinner className="size-4 text-[#060b16]" />
                                            <span>Enviando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send className="size-4" />
                                            <span>Enviar Solicitud</span>
                                        </>
                                    )}
                                </RuvarButton>
                            </div>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
