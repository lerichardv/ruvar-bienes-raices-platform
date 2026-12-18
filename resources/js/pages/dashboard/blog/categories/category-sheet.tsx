import { useForm } from "@inertiajs/react";
import { type FormEvent, useEffect } from "react";
import { toast } from "sonner";
import { FormSheet } from "@/components/dashboard/form-sheet";
import type { BlogCategoryItem } from "../types";
import { CategoryForm, type CategoryFormData } from "./category-form";

interface CategorySheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    category: BlogCategoryItem | null;
}

export function CategorySheet({ open, onOpenChange, category }: CategorySheetProps) {
    const isEditing = category !== null;

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<CategoryFormData>({
            name: "",
            description: "",
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        if (category) {
            setData({
                name: category.name,
                description: category.description ?? "",
            });
        } else {
            reset();
            setData({
                name: "",
                description: "",
            });
        }
        clearErrors();
    }, [open, category]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (category) {
            put(`/dashboard/articulos/categorias/${category.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Categoría actualizada.");
                    onOpenChange(false);
                },
                onError: () => {
                    toast.error("Revisa los campos del formulario.");
                },
            });
            return;
        }

        post("/dashboard/articulos/categorias", {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Categoría creada.");
                onOpenChange(false);
            },
            onError: () => {
                toast.error("Revisa los campos del formulario.");
            },
        });
    };

    return (
        <FormSheet
            open={open}
            onOpenChange={onOpenChange}
            title={isEditing ? "Editar Categoría" : "Nueva Categoría"}
            description="Define el nombre y una descripción breve para esta categoría."
            formId="category-sheet-form"
            submitLabel={isEditing ? "Guardar Cambios" : "Crear Categoría"}
            processing={processing}
            size="md"
        >
            <CategoryForm
                formId="category-sheet-form"
                data={data}
                errors={errors}
                onChange={(field, value) => {
                    setData((prev) => ({ ...prev, [field]: value }));
                    clearErrors(field);
                }}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
