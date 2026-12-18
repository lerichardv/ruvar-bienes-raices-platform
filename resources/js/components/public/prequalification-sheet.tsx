import { useForm } from "@inertiajs/react";
import {
    Briefcase,
    Building2,
    CheckCircle2,
    FolderKanban,
    Send,
    ShieldCheck,
    UserCheck,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { RuvarBadge, RuvarButton } from "@/components/public";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";

export interface PrequalificationSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    propertyId?: number | null;
    projectId?: number | null;
    targetLabel: string;
    targetKind: "property" | "project";
}

export function PrequalificationSheet({
    open,
    onOpenChange,
    propertyId = null,
    projectId = null,
    targetLabel,
    targetKind,
}: PrequalificationSheetProps) {
    const [submittedSuccess, setSubmittedSuccess] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        property_id: propertyId ? String(propertyId) : "",
        project_id: projectId ? String(projectId) : "",
        dni: "",
        name: "",
        email: "",
        phone: "",
        city: "",
        income_type: "job" as "job" | "independent",
        income_value: "",
        employment_tenure: "",
    });

    useEffect(() => {
        setData((prev) => ({
            ...prev,
            property_id: propertyId ? String(propertyId) : "",
            project_id: projectId ? String(projectId) : "",
        }));
    }, [propertyId, projectId, setData]);

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setSubmittedSuccess(false);
            clearErrors();
        }
        onOpenChange(nextOpen);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post("/precalificaciones", {
            preserveScroll: true,
            onSuccess: () => {
                setSubmittedSuccess(true);
                reset(
                    "dni",
                    "name",
                    "email",
                    "phone",
                    "city",
                    "income_type",
                    "income_value",
                    "employment_tenure",
                );
                toast.success(
                    "Precalificación enviada. Revisa tu correo electrónico para ver la confirmación.",
                );
            },
            onError: () => {
                toast.error("Revisa los campos del formulario e intenta nuevamente.");
            },
        });
    };

    const fieldClass =
        "h-11 w-full rounded-sm border border-white/15 bg-[#060b16] px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-sky-400 focus:outline-hidden";

    const labelClass = "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-300";

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent
                side="right"
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex w-full flex-col border-l border-white/15 bg-[#091224] p-0 text-slate-100 shadow-2xl shadow-black/80 sm:max-w-lg"
            >
                {submittedSuccess ? (
                    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
                        <div className="flex size-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                            <CheckCircle2 className="size-8" />
                        </div>

                        <SheetHeader className="mt-5 items-center text-center">
                            <SheetTitle className="text-xl font-bold uppercase tracking-tight text-white">
                                ¡Precalificación Recibida!
                            </SheetTitle>
                            <SheetDescription className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                                Hemos registrado tu solicitud para{" "}
                                <span className="font-semibold text-white">{targetLabel}</span> y te
                                enviamos un correo de confirmación. Un asesor revisará tus datos y
                                te responderá por correo electrónico.
                            </SheetDescription>
                        </SheetHeader>

                        <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
                            <RuvarButton
                                type="button"
                                variant="primary"
                                size="md"
                                className="w-full"
                                onClick={() => handleOpenChange(false)}
                            >
                                Entendido
                            </RuvarButton>
                        </div>
                    </div>
                ) : (
                    <>
                        <SheetHeader className="border-b border-white/10 px-6 py-5">
                            <div className="flex items-center gap-2">
                                <RuvarBadge tone="sky">
                                    <ShieldCheck className="size-3.5" />
                                    <span>Precalificación Crediticia</span>
                                </RuvarBadge>
                            </div>
                            <SheetTitle className="mt-2 text-xl font-bold uppercase tracking-tight text-white">
                                Solicitar Precalificación
                            </SheetTitle>
                            <SheetDescription className="text-xs leading-relaxed text-slate-400">
                                Completa tus datos para evaluar tu perfil financiero y recibir una
                                respuesta personalizada por correo electrónico.
                            </SheetDescription>

                            <div className="mt-3 flex items-center gap-2.5 rounded-sm border border-sky-400/25 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-200">
                                {targetKind === "property" ? (
                                    <Building2 className="size-4 shrink-0 text-sky-400" />
                                ) : (
                                    <FolderKanban className="size-4 shrink-0 text-sky-400" />
                                )}
                                <div className="min-w-0">
                                    <span className="block text-[10px] font-bold uppercase tracking-widest text-sky-400">
                                        {targetKind === "property" ? "Propiedad" : "Proyecto"}
                                    </span>
                                    <span className="block truncate font-semibold text-white">
                                        {targetLabel}
                                    </span>
                                </div>
                            </div>
                        </SheetHeader>

                        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                                <div>
                                    <label htmlFor="preq-dni" className={labelClass}>
                                        DNI / Número de Identidad *
                                    </label>
                                    <input
                                        id="preq-dni"
                                        type="text"
                                        value={data.dni}
                                        onChange={(e) => setData("dni", e.target.value)}
                                        placeholder="Ej. 0801-1990-12345"
                                        className={fieldClass}
                                        required
                                    />
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Si ya te has precalificado antes, vincularemos esta nueva
                                        propiedad a tu perfil.
                                    </p>
                                    <InputError message={errors.dni} className="mt-1" />
                                </div>

                                <div>
                                    <label htmlFor="preq-name" className={labelClass}>
                                        Nombre Completo *
                                    </label>
                                    <input
                                        id="preq-name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        placeholder="Ej. María Fernanda López"
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.name} className="mt-1" />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="preq-email" className={labelClass}>
                                            Correo Electrónico *
                                        </label>
                                        <input
                                            id="preq-email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData("email", e.target.value)}
                                            placeholder="correo@ejemplo.com"
                                            className={fieldClass}
                                            required
                                        />
                                        <InputError message={errors.email} className="mt-1" />
                                    </div>

                                    <div>
                                        <label htmlFor="preq-phone" className={labelClass}>
                                            Teléfono de Contacto *
                                        </label>
                                        <input
                                            id="preq-phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) => setData("phone", e.target.value)}
                                            placeholder="+504 9999-9999"
                                            className={fieldClass}
                                            required
                                        />
                                        <InputError message={errors.phone} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="preq-city" className={labelClass}>
                                        Ciudad *
                                    </label>
                                    <input
                                        id="preq-city"
                                        type="text"
                                        value={data.city}
                                        onChange={(e) => setData("city", e.target.value)}
                                        placeholder="Ej. Tegucigalpa, San Pedro Sula..."
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.city} className="mt-1" />
                                </div>

                                <div>
                                    <span className={labelClass}>Tipo de Ingreso *</span>
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => setData("income_type", "job")}
                                            className={`flex items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                                                data.income_type === "job"
                                                    ? "border-sky-400 bg-sky-500/20 text-white"
                                                    : "border-white/15 bg-[#060b16] text-slate-400 hover:border-white/30 hover:text-white"
                                            }`}
                                        >
                                            <Briefcase className="size-3.5" />
                                            <span>Empleo</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData("income_type", "independent");
                                                setData("employment_tenure", "");
                                            }}
                                            className={`flex items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                                                data.income_type === "independent"
                                                    ? "border-sky-400 bg-sky-500/20 text-white"
                                                    : "border-white/15 bg-[#060b16] text-slate-400 hover:border-white/30 hover:text-white"
                                            }`}
                                        >
                                            <UserCheck className="size-3.5" />
                                            <span>Independiente</span>
                                        </button>
                                    </div>
                                    <InputError message={errors.income_type} className="mt-1" />
                                </div>

                                <div>
                                    <label htmlFor="preq-income-value" className={labelClass}>
                                        Ingreso Mensual Aproximado (L) *
                                    </label>
                                    <input
                                        id="preq-income-value"
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        value={data.income_value}
                                        onChange={(e) => setData("income_value", e.target.value)}
                                        placeholder="Ej. 35000"
                                        className={fieldClass}
                                        required
                                    />
                                    <InputError message={errors.income_value} className="mt-1" />
                                </div>

                                {data.income_type === "job" && (
                                    <div>
                                        <label htmlFor="preq-tenure" className={labelClass}>
                                            Tiempo que lleva trabajando *
                                        </label>
                                        <input
                                            id="preq-tenure"
                                            type="text"
                                            value={data.employment_tenure}
                                            onChange={(e) =>
                                                setData("employment_tenure", e.target.value)
                                            }
                                            placeholder="Ej. 2 años y 6 meses"
                                            className={fieldClass}
                                            required
                                        />
                                        <InputError
                                            message={errors.employment_tenure}
                                            className="mt-1"
                                        />
                                    </div>
                                )}

                                <InputError message={errors.property_id} />
                                <InputError message={errors.project_id} />
                            </div>

                            <SheetFooter className="border-t border-white/10 bg-[#070e1d] px-6 py-4">
                                <div className="flex w-full items-center gap-3">
                                    <RuvarButton
                                        type="button"
                                        variant="subtle"
                                        size="md"
                                        onClick={() => handleOpenChange(false)}
                                        disabled={processing}
                                        className="flex-1"
                                    >
                                        Cancelar
                                    </RuvarButton>

                                    <RuvarButton
                                        type="submit"
                                        variant="primary"
                                        size="md"
                                        disabled={processing}
                                        className="flex-1"
                                    >
                                        {processing ? (
                                            <>
                                                <Spinner className="size-4" />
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
                            </SheetFooter>
                        </form>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
