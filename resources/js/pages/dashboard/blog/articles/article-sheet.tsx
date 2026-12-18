import { useForm } from "@inertiajs/react";
import { Save, Send } from "lucide-react";
import { type FormEvent, useEffect } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import type { ArticleStatusValue, BlogArticleItem, BlogCategoryItem } from "../types";
import { ArticleForm, type ArticleFormData } from "./article-form";

interface ArticleSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    article: BlogArticleItem | null;
    categories: BlogCategoryItem[];
}

export function ArticleSheet({ open, onOpenChange, article, categories }: ArticleSheetProps) {
    const isEditing = article !== null;

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<ArticleFormData>({
            title: "",
            slug: "",
            short_description: "",
            content: "",
            featured_image: null,
            remove_featured_image: false,
            status: "draft",
            category_ids: [],
        });

    useEffect(() => {
        if (open) {
            if (article) {
                setData({
                    _method: "PUT",
                    title: article.title,
                    slug: article.slug,
                    short_description: article.short_description,
                    content: article.content ?? "",
                    featured_image: null,
                    remove_featured_image: false,
                    status: article.status,
                    category_ids: article.category_ids ?? [],
                });
            } else {
                reset();
                setData({
                    title: "",
                    slug: "",
                    short_description: "",
                    content: "",
                    featured_image: null,
                    remove_featured_image: false,
                    status: "draft",
                    category_ids: [],
                });
            }
            clearErrors();
        }
    }, [open, article]);

    const toggleCategory = (id: number) => {
        const exists = data.category_ids.includes(id);
        setData(
            "category_ids",
            exists ? data.category_ids.filter((item) => item !== id) : [...data.category_ids, id],
        );
        clearErrors("category_ids");
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const targetUrl = isEditing ? `/dashboard/articulos/${article.id}` : "/dashboard/articulos";

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Artículo actualizado correctamente."
                        : "Artículo creado correctamente.",
                );
                onOpenChange(false);
            },
            onError: () => {
                toast.error("Revisa los campos del artículo e intenta nuevamente.");
            },
        });
    };

    const submitLabel = processing
        ? "Guardando..."
        : data.status === "published"
          ? isEditing
              ? "Actualizar y Publicar"
              : "Publicar Artículo"
          : isEditing
            ? "Guardar Cambios"
            : "Guardar Borrador";

    return (
        <FormSheet
            open={open}
            onOpenChange={onOpenChange}
            title={isEditing ? "Editar Artículo" : "Nuevo Artículo"}
            description="Redacta el contenido con el editor enriquecido, asigna una o más categorías y guarda como borrador o publica directamente."
            formId="article-form"
            submitLabel={submitLabel}
            submitIcon={
                data.status === "published" ? (
                    <Send className="size-4" />
                ) : (
                    <Save className="size-4" />
                )
            }
            processing={processing}
            size="3xl"
        >
            <ArticleForm
                formId="article-form"
                data={data}
                errors={errors}
                article={article}
                categories={categories}
                isEditing={isEditing}
                onChange={(field, value) => {
                    setData((prev) => ({ ...prev, [field]: value }));
                    clearErrors(field);
                }}
                onToggleCategory={toggleCategory}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
