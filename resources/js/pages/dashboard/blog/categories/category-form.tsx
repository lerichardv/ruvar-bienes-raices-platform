import type { FormEvent } from "react";
import InputError from "@/components/input-error";
import { cn } from "@/lib/utils";

export interface CategoryFormData {
    name: string;
    description: string;
}

interface CategoryFormProps {
    formId: string;
    data: CategoryFormData;
    errors: Partial<Record<keyof CategoryFormData, string>>;
    onChange: <K extends keyof CategoryFormData>(field: K, value: CategoryFormData[K]) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const fieldErrorClass =
    "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40";

export function CategoryForm({ formId, data, errors, onChange, onSubmit }: CategoryFormProps) {
    return (
        <form id={formId} onSubmit={onSubmit} noValidate className="space-y-4">
            <div>
                <label
                    htmlFor="category-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                    Nombre *
                </label>
                <input
                    id="category-name"
                    type="text"
                    value={data.name}
                    onChange={(e) => onChange("name", e.target.value)}
                    placeholder="Ej. Mercado Inmobiliario"
                    aria-invalid={Boolean(errors.name)}
                    className={cn(
                        "h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none",
                        errors.name && fieldErrorClass,
                    )}
                />
                <InputError message={errors.name} className="mt-1" />
            </div>

            <div>
                <label
                    htmlFor="category-description"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                    Descripción
                </label>
                <textarea
                    id="category-description"
                    rows={3}
                    value={data.description}
                    onChange={(e) => onChange("description", e.target.value)}
                    placeholder="Descripción breve para esta categoría..."
                    aria-invalid={Boolean(errors.description)}
                    className={cn(
                        "w-full rounded-xl border bg-background p-3 text-sm focus:outline-none",
                        errors.description && fieldErrorClass,
                    )}
                />
                <InputError message={errors.description} className="mt-1" />
            </div>
        </form>
    );
}
