import { router } from "@inertiajs/react";
import { Save } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import { BankForm, type BankFormValues } from "./bank-form";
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

    const handleFieldChange = <K extends keyof BankFormValues>(
        field: K,
        value: BankFormValues[K],
    ) => {
        switch (field) {
            case "name":
                setName(value as string);
                break;
            case "annualRate":
                setAnnualRate(value as string);
                break;
            case "minDownPayment":
                setMinDownPayment(value as string);
                break;
            case "defaultTerm":
                setDefaultTerm(value as string);
                break;
            case "maxTerm":
                setMaxTerm(value as string);
                break;
            case "sortOrder":
                setSortOrder(value as string);
                break;
            case "notes":
                setNotes(value as string);
                break;
            case "isActive":
                setIsActive(value as boolean);
                break;
            default:
                break;
        }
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

    return (
        <FormSheet
            open={open}
            onOpenChange={onOpenChange}
            title={isEditing ? (bank?.name ?? "Editar Banco") : "Registrar Institución Financiera"}
            description="Configura la tasa anual referencial, prima mínima y plazos disponibles para la calculadora financiera pública."
            formId="bank-sheet-form"
            submitLabel={
                processing ? "Guardando..." : isEditing ? "Guardar Cambios" : "Crear Banco"
            }
            submitIcon={<Save className="size-4" />}
            processing={processing}
            size="xl"
        >
            <BankForm
                formId="bank-sheet-form"
                values={{
                    name,
                    annualRate,
                    minDownPayment,
                    defaultTerm,
                    maxTerm,
                    sortOrder,
                    notes,
                    isActive,
                    logoPreview,
                }}
                errors={errors}
                onFieldChange={handleFieldChange}
                onLogoChange={handleLogoChange}
                onRemoveLogo={handleRemoveLogo}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
