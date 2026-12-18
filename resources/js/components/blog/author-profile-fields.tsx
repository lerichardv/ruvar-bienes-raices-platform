import { ImagePlus, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import InputError from "@/components/input-error";
import { cn } from "@/lib/utils";

export const COUNTRY_CODE_OPTIONS = [
    { code: "+504", label: "HN (+504)" },
    { code: "+1", label: "US/CA (+1)" },
    { code: "+502", label: "GT (+502)" },
    { code: "+503", label: "SV (+503)" },
    { code: "+505", label: "NI (+505)" },
    { code: "+506", label: "CR (+506)" },
    { code: "+507", label: "PA (+507)" },
    { code: "+52", label: "MX (+52)" },
    { code: "+34", label: "ES (+34)" },
] as const;

export function splitPhoneNumber(raw: string | null | undefined): {
    countryCode: string;
    digits: string;
} {
    const value = (raw ?? "").trim();
    if (!value) {
        return { countryCode: "+504", digits: "" };
    }

    const matched = COUNTRY_CODE_OPTIONS.find((opt) => value.startsWith(opt.code));
    if (matched) {
        const rest = value.slice(matched.code.length).replace(/\D/g, "");
        return { countryCode: matched.code, digits: rest };
    }

    const plusMatch = value.match(/^(\+\d{1,4})\s*(.*)$/);
    if (plusMatch) {
        return {
            countryCode: plusMatch[1],
            digits: plusMatch[2].replace(/\D/g, ""),
        };
    }

    return { countryCode: "+504", digits: value.replace(/\D/g, "") };
}

export interface AuthorProfileFormValues {
    profession: string;
    company: string;
    phone_country_code: string;
    phone_number: string;
    public_email: string;
    bio: string;
    avatar: File | null;
    remove_avatar: boolean;
    facebook_url: string;
    instagram_url: string;
    linkedin_url: string;
    x_url: string;
    whatsapp_country_code: string;
    whatsapp_number: string;
}

interface AuthorProfileFieldsProps {
    data: AuthorProfileFormValues;
    errors: Partial<Record<keyof AuthorProfileFormValues, string>>;
    existingAvatarUrl?: string | null;
    onChange: <K extends keyof AuthorProfileFormValues>(
        field: K,
        value: AuthorProfileFormValues[K],
    ) => void;
    inputClassName?: string;
    labelClassName?: string;
}

export function AuthorProfileFields({
    data,
    errors,
    existingAvatarUrl = null,
    onChange,
    inputClassName = "h-10 w-full rounded-xl border bg-background px-3 text-sm",
    labelClassName = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground",
}: AuthorProfileFieldsProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!data.avatar) {
            setPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(data.avatar);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [data.avatar]);

    const activePreview = previewUrl ?? (data.remove_avatar ? null : existingAvatarUrl);
    const fieldErrorClass =
        "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40";

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="author-profession" className={labelClassName}>
                        Profesión *
                    </label>
                    <input
                        id="author-profession"
                        type="text"
                        value={data.profession}
                        onChange={(e) => onChange("profession", e.target.value)}
                        placeholder="Ej. Asesor Inmobiliario"
                        aria-invalid={Boolean(errors.profession)}
                        className={cn(inputClassName, errors.profession && fieldErrorClass)}
                    />
                    <InputError message={errors.profession} className="mt-1" />
                </div>

                <div>
                    <label htmlFor="author-company" className={labelClassName}>
                        Empresa
                    </label>
                    <input
                        id="author-company"
                        type="text"
                        value={data.company}
                        onChange={(e) => onChange("company", e.target.value)}
                        placeholder="Ej. RUVAR Bienes Raíces"
                        aria-invalid={Boolean(errors.company)}
                        className={cn(inputClassName, errors.company && fieldErrorClass)}
                    />
                    <InputError message={errors.company} className="mt-1" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="author-phone" className={labelClassName}>
                        Teléfono (solo números)
                    </label>
                    <div className="flex gap-2">
                        <select
                            aria-label="Código de país teléfono"
                            value={data.phone_country_code}
                            onChange={(e) => onChange("phone_country_code", e.target.value)}
                            aria-invalid={Boolean(errors.phone_country_code)}
                            className={cn(
                                "h-10 w-28 shrink-0 rounded-xl border bg-background px-2 text-xs font-semibold",
                                errors.phone_country_code && fieldErrorClass,
                            )}
                        >
                            {COUNTRY_CODE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <input
                            id="author-phone"
                            type="text"
                            inputMode="numeric"
                            value={data.phone_number}
                            onChange={(e) =>
                                onChange("phone_number", e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="99887766"
                            aria-invalid={Boolean(errors.phone_number)}
                            className={cn(inputClassName, errors.phone_number && fieldErrorClass)}
                        />
                    </div>
                    <InputError
                        message={errors.phone_country_code || errors.phone_number}
                        className="mt-1"
                    />
                </div>

                <div>
                    <label htmlFor="author-whatsapp" className={labelClassName}>
                        WhatsApp (solo números)
                    </label>
                    <div className="flex gap-2">
                        <select
                            aria-label="Código de país WhatsApp"
                            value={data.whatsapp_country_code}
                            onChange={(e) => onChange("whatsapp_country_code", e.target.value)}
                            aria-invalid={Boolean(errors.whatsapp_country_code)}
                            className={cn(
                                "h-10 w-28 shrink-0 rounded-xl border bg-background px-2 text-xs font-semibold",
                                errors.whatsapp_country_code && fieldErrorClass,
                            )}
                        >
                            {COUNTRY_CODE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <input
                            id="author-whatsapp"
                            type="text"
                            inputMode="numeric"
                            value={data.whatsapp_number}
                            onChange={(e) =>
                                onChange("whatsapp_number", e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="99887766"
                            aria-invalid={Boolean(errors.whatsapp_number)}
                            className={cn(inputClassName, errors.whatsapp_number && fieldErrorClass)}
                        />
                    </div>
                    <InputError
                        message={errors.whatsapp_country_code || errors.whatsapp_number}
                        className="mt-1"
                    />
                </div>
            </div>

            <div>
                <label htmlFor="author-public-email" className={labelClassName}>
                    Correo Público
                </label>
                <input
                    id="author-public-email"
                    type="email"
                    value={data.public_email}
                    onChange={(e) => onChange("public_email", e.target.value)}
                    placeholder="autor@ruvarbienesraices.com"
                    aria-invalid={Boolean(errors.public_email)}
                    className={cn(inputClassName, errors.public_email && fieldErrorClass)}
                />
                <InputError message={errors.public_email} className="mt-1" />
            </div>

            <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="author-bio" className={cn(labelClassName, "mb-0")}>
                        Biografía
                    </label>
                    <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                        {data.bio.length} / 1500
                    </span>
                </div>
                <textarea
                    id="author-bio"
                    rows={3}
                    value={data.bio}
                    onChange={(e) => onChange("bio", e.target.value)}
                    placeholder="Breve reseña profesional del autor..."
                    aria-invalid={Boolean(errors.bio)}
                    className={cn(
                        "w-full rounded-xl border bg-background p-3 text-sm",
                        errors.bio && fieldErrorClass,
                    )}
                />
                <InputError message={errors.bio} className="mt-1" />
            </div>

            {/* Avatar Dropzone matching project-form / ImageGalleryField */}
            <div>
                <label className={labelClassName}>Foto de Perfil</label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {activePreview ? (
                        <div className="flex flex-col items-center gap-1.5">
                            <img
                                src={activePreview}
                                alt="Vista previa del perfil"
                                className="size-20 shrink-0 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    onChange("avatar", null);
                                    onChange("remove_avatar", true);
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400"
                            >
                                <Trash2 className="size-3" />
                                <span>Quitar imagen</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
                            <User className="size-8" />
                        </div>
                    )}
                    <label
                        aria-invalid={Boolean(errors.avatar)}
                        className={cn(
                            "flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-5 text-center transition-colors hover:border-[#0b1a30] hover:bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-400",
                            errors.avatar && fieldErrorClass,
                        )}
                    >
                        <ImagePlus className="mb-1.5 size-6 text-slate-400" />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            {data.avatar
                                ? data.avatar.name
                                : activePreview
                                  ? "Haz clic para cambiar la foto de perfil"
                                  : "Haz clic para subir foto de perfil"}
                        </span>
                        <span className="mt-1 text-[10px] text-slate-400">
                            JPG, PNG o WebP (máx. 3 MB)
                        </span>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                onChange("avatar", file);
                                if (file) {
                                    onChange("remove_avatar", false);
                                }
                                e.target.value = "";
                            }}
                        />
                    </label>
                </div>
                <InputError message={errors.avatar} className="mt-1" />
            </div>

            <div className="space-y-3 border-t pt-4 dark:border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Redes Sociales (URLs válidas)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="author-facebook"
                            className="mb-1 block text-[11px] font-medium text-muted-foreground"
                        >
                            Facebook
                        </label>
                        <input
                            id="author-facebook"
                            type="url"
                            value={data.facebook_url}
                            onChange={(e) => onChange("facebook_url", e.target.value)}
                            placeholder="https://facebook.com/usuario"
                            aria-invalid={Boolean(errors.facebook_url)}
                            className={cn(inputClassName, errors.facebook_url && fieldErrorClass)}
                        />
                        <InputError message={errors.facebook_url} className="mt-1" />
                    </div>
                    <div>
                        <label
                            htmlFor="author-instagram"
                            className="mb-1 block text-[11px] font-medium text-muted-foreground"
                        >
                            Instagram
                        </label>
                        <input
                            id="author-instagram"
                            type="url"
                            value={data.instagram_url}
                            onChange={(e) => onChange("instagram_url", e.target.value)}
                            placeholder="https://instagram.com/usuario"
                            aria-invalid={Boolean(errors.instagram_url)}
                            className={cn(inputClassName, errors.instagram_url && fieldErrorClass)}
                        />
                        <InputError message={errors.instagram_url} className="mt-1" />
                    </div>
                    <div>
                        <label
                            htmlFor="author-linkedin"
                            className="mb-1 block text-[11px] font-medium text-muted-foreground"
                        >
                            LinkedIn
                        </label>
                        <input
                            id="author-linkedin"
                            type="url"
                            value={data.linkedin_url}
                            onChange={(e) => onChange("linkedin_url", e.target.value)}
                            placeholder="https://linkedin.com/in/usuario"
                            aria-invalid={Boolean(errors.linkedin_url)}
                            className={cn(inputClassName, errors.linkedin_url && fieldErrorClass)}
                        />
                        <InputError message={errors.linkedin_url} className="mt-1" />
                    </div>
                    <div>
                        <label
                            htmlFor="author-x"
                            className="mb-1 block text-[11px] font-medium text-muted-foreground"
                        >
                            X (Twitter)
                        </label>
                        <input
                            id="author-x"
                            type="url"
                            value={data.x_url}
                            onChange={(e) => onChange("x_url", e.target.value)}
                            placeholder="https://x.com/usuario"
                            aria-invalid={Boolean(errors.x_url)}
                            className={cn(inputClassName, errors.x_url && fieldErrorClass)}
                        />
                        <InputError message={errors.x_url} className="mt-1" />
                    </div>
                </div>
            </div>
        </>
    );
}
