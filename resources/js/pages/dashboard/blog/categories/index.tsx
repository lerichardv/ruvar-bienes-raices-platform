import { Head, router } from "@inertiajs/react";
import { Edit3, Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { dashboard } from "@/routes";
import type { BlogCategoryItem } from "../types";
import { CategorySheet } from "./category-sheet";

interface Props {
    categories: BlogCategoryItem[];
    can: {
        manage: boolean;
    };
}

export default function ArticleCategoriesIndex({ categories, can }: Props) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<BlogCategoryItem | null>(null);
    const [categoryToDelete, setCategoryToDelete] = useState<BlogCategoryItem | null>(null);

    const openCreate = () => {
        setEditingCategory(null);
        setSheetOpen(true);
    };

    const openEdit = (category: BlogCategoryItem) => {
        setEditingCategory(category);
        setSheetOpen(true);
    };

    const handleDelete = () => {
        if (!categoryToDelete) return;

        router.delete(`/dashboard/articulos/categorias/${categoryToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Categoría eliminada.");
                setCategoryToDelete(null);
            },
        });
    };

    return (
        <>
            <Head title="Categorías del Blog - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            CATEGORÍAS DEL BLOG
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            ORGANIZA LOS ARTÍCULOS POR GRUPOS O TEMÁTICAS
                        </p>
                    </div>

                    {can.manage && (
                        <Button
                            type="button"
                            className="h-10 w-fit cursor-pointer rounded-xl"
                            onClick={openCreate}
                        >
                            <Plus className="mr-1.5 size-4" />
                            Nueva Categoría
                        </Button>
                    )}
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {categories.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Tag className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                Aún no hay categorías creadas
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                Crea categorías como Mercado Inmobiliario, Financiamiento o
                                Consejos.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                    <tr>
                                        <th className="px-5 py-3.5">Nombre</th>
                                        <th className="px-5 py-3.5">Slug</th>
                                        <th className="px-5 py-3.5">Descripción</th>
                                        <th className="px-5 py-3.5">Artículos</th>
                                        <th className="px-5 py-3.5 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {categories.map((cat) => (
                                        <tr key={cat.id}>
                                            <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">
                                                {cat.name}
                                            </td>
                                            <td className="px-5 py-4 font-mono text-xs text-slate-500">
                                                {cat.slug}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-500">
                                                {cat.description || "—"}
                                            </td>
                                            <td className="px-5 py-4 text-xs font-bold tabular-nums">
                                                {cat.articles_count ?? 0}
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                {can.manage && (
                                                    <div className="inline-flex items-center gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => openEdit(cat)}
                                                        >
                                                            <Edit3 className="size-4" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => setCategoryToDelete(cat)}
                                                        >
                                                            <Trash2 className="size-4 text-rose-500" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <CategorySheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                category={editingCategory}
            />

            <Dialog
                open={categoryToDelete !== null}
                onOpenChange={(open) => !open && setCategoryToDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Eliminar Categoría</DialogTitle>
                        <DialogDescription>
                            ¿Seguro que deseas eliminar la categoría{" "}
                            <span className="font-semibold text-foreground">
                                {categoryToDelete?.name}
                            </span>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCategoryToDelete(null)}
                        >
                            Cancelar
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleDelete}>
                            Eliminar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ArticleCategoriesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "ARTÍCULOS",
            href: "/dashboard/articulos",
        },
        {
            title: "CATEGORÍAS",
            href: "/dashboard/articulos/categorias",
        },
    ],
};
