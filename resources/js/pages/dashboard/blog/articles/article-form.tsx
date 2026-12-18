import { ImagePlus } from "lucide-react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import { RichTextEditor } from "@/components/rich-text-editor";
import { validateImageFileSize } from "@/lib/media-upload";
import type { ArticleStatusValue, BlogArticleItem, BlogCategoryItem } from "../types";

export interface ArticleFormData {
    _method?: string;
    title: string;
    slug: string;
    short_description: string;
    content: string;
    featured_image: File | null;
    remove_featured_image: boolean;
    status: ArticleStatusValue;
    category_ids: number[];
}

interface ArticleFormProps {
    formId: string;
    data: ArticleFormData;
    errors: Partial<Record<keyof ArticleFormData, string>>;
    article: BlogArticleItem | null;
    categories: BlogCategoryItem[];
    isEditing: boolean;
    onChange: <K extends keyof ArticleFormData>(field: K, value: ArticleFormData[K]) => void;
    onToggleCategory: (id: number) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const fieldErrorClass =
    "border-destructive ring-[3px] ring-destructive/20 dark:border-destructive dark:ring-destructive/40";

export function ArticleForm({
    formId,
    data,
    errors,
    article,
    categories,
    isEditing,
    onChange,
    onToggleCategory,
    onSubmit,
}: ArticleFormProps) {
    return (
        <form id={formId} noValidate onSubmit={onSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="article-title"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                        Título *
                    </label>
                    <input
                        id="article-title"
                        type="text"
                        value={data.title}
                        onChange={(e) => onChange("title", e.target.value)}
                        placeholder="Ej. Guía para comprar tu primera vivienda"
                        aria-invalid={Boolean(errors.title)}
                        className={`h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none ${
                            errors.title ? fieldErrorClass : "border-input"
                        }`}
                    />
                    <InputError message={errors.title} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="article-slug"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                        Slug (opcional)
                    </label>
                    <input
                        id="article-slug"
                        type="text"
                        value={data.slug}
                        onChange={(e) => onChange("slug", e.target.value)}
                        placeholder="se-genera-automaticamente"
                        aria-invalid={Boolean(errors.slug)}
                        className={`h-10 w-full rounded-xl border bg-background px-3 font-mono text-xs focus:outline-none ${
                            errors.slug ? fieldErrorClass : "border-input"
                        }`}
                    />
                    <InputError message={errors.slug} className="mt-1" />
                </div>
            </div>

            <div>
                <label
                    htmlFor="article-short-desc"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                    Descripción corta *
                </label>
                <textarea
                    id="article-short-desc"
                    rows={2}
                    value={data.short_description}
                    onChange={(e) => onChange("short_description", e.target.value)}
                    placeholder="Resumen breve que se mostrará en las tarjetas del blog..."
                    aria-invalid={Boolean(errors.short_description)}
                    className={`w-full rounded-xl border bg-background p-3 text-sm focus:outline-none ${
                        errors.short_description ? fieldErrorClass : "border-input"
                    }`}
                />
                <InputError message={errors.short_description} className="mt-1" />
            </div>

            <div>
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Categorías (puedes elegir varias)
                </span>
                {categories.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No hay categorías creadas aún.</p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => {
                            const selected = data.category_ids.includes(cat.id);
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => onToggleCategory(cat.id)}
                                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                        selected
                                            ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            );
                        })}
                    </div>
                )}
                <InputError message={errors.category_ids} className="mt-1" />
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Imagen Destacada *
                </label>
                <div className="flex flex-wrap items-center gap-3">
                    <label
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted/40 ${
                            errors.featured_image ? fieldErrorClass : "border-input"
                        }`}
                    >
                        <ImagePlus className="size-4" />
                        <span>
                            {data.featured_image
                                ? data.featured_image.name
                                : isEditing
                                  ? "Cambiar imagen destacada"
                                  : "Seleccionar imagen destacada *"}
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                if (file) {
                                    const error = validateImageFileSize(file);
                                    if (error) {
                                        toast.error(error);
                                        e.target.value = "";
                                        return;
                                    }
                                }
                                onChange("featured_image", file);
                                onChange("remove_featured_image", false);
                            }}
                        />
                    </label>

                    {article?.featured_image_url && !data.featured_image && (
                        <img
                            src={article.featured_image_url}
                            alt={article.title}
                            className="h-10 w-16 rounded-lg border object-cover"
                        />
                    )}
                </div>
                <InputError message={errors.featured_image} className="mt-1" />
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Contenido del Artículo *
                </label>
                <RichTextEditor
                    value={data.content}
                    onChange={(html) => onChange("content", html)}
                    placeholder="Escribe el artículo completo..."
                    error={Boolean(errors.content)}
                />
                <InputError message={errors.content} className="mt-1" />
            </div>

            <div>
                <label
                    htmlFor="article-status"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                    Estado de Publicación
                </label>
                <select
                    id="article-status"
                    value={data.status}
                    onChange={(e) => onChange("status", e.target.value as ArticleStatusValue)}
                    aria-invalid={Boolean(errors.status)}
                    className={`h-10 w-full rounded-xl border bg-background px-3 text-sm focus:outline-none sm:w-64 ${
                        errors.status ? fieldErrorClass : "border-input"
                    }`}
                >
                    <option value="draft">Borrador</option>
                    <option value="published">Publicado</option>
                    <option value="unpublished">No publicado</option>
                </select>
                <InputError message={errors.status} className="mt-1" />
            </div>
        </form>
    );
}
