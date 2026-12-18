import type { FormEvent } from "react";
import {
    AuthorProfileFields,
    type AuthorProfileFormValues,
} from "@/components/blog/author-profile-fields";
import InputError from "@/components/input-error";
import { cn } from "@/lib/utils";

export interface AuthorUserOption {
    id: number;
    name: string;
    email: string;
}

export interface AuthorFormData extends AuthorProfileFormValues {
    _method?: string;
    user_id: string;
}

interface AuthorFormProps {
    formId: string;
    data: AuthorFormData;
    errors: Partial<Record<keyof AuthorFormData, string>>;
    userOptions: AuthorUserOption[];
    existingAvatarUrl?: string | null;
    onChange: <K extends keyof AuthorFormData>(field: K, value: AuthorFormData[K]) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function AuthorForm({
    formId,
    data,
    errors,
    userOptions,
    existingAvatarUrl,
    onChange,
    onSubmit,
}: AuthorFormProps) {
    return (
        <form id={formId} onSubmit={onSubmit} noValidate className="space-y-4">
            <div>
                <label
                    htmlFor="author-user"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                    Usuario conectado *
                </label>
                <select
                    id="author-user"
                    value={data.user_id}
                    onChange={(e) => onChange("user_id", e.target.value)}
                    aria-invalid={Boolean(errors.user_id)}
                    className={cn(
                        "h-10 w-full rounded-xl border bg-background px-3 text-sm",
                        errors.user_id &&
                            "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40",
                    )}
                >
                    <option value="">Selecciona un usuario...</option>
                    {userOptions.map((u) => (
                        <option key={u.id} value={u.id}>
                            {u.name} ({u.email})
                        </option>
                    ))}
                </select>
                {userOptions.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                        Todos los usuarios existentes ya tienen un perfil de autor asignado. Crea un
                        usuario primero en Usuarios.
                    </p>
                )}
                <InputError message={errors.user_id} className="mt-1" />
            </div>

            <AuthorProfileFields
                data={data}
                errors={errors}
                existingAvatarUrl={existingAvatarUrl}
                onChange={(field, value) => onChange(field, value as AuthorFormData[typeof field])}
            />
        </form>
    );
}
