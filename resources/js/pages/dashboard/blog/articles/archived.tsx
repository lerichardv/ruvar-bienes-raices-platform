import { Head, Link, router } from "@inertiajs/react";
import { Archive, ArrowLeft, RotateCcw, Trash2 } from "lucide-react";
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
import { Spinner } from "@/components/ui/spinner";
import { dashboard } from "@/routes";
import type { BlogArticleItem } from "../types";

interface Props {
    articles: BlogArticleItem[];
    can: {
        manage: boolean;
    };
}

export default function ArchivedArticlesIndex({ articles, can }: Props) {
    const [articleToDelete, setArticleToDelete] = useState<BlogArticleItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const handleRestore = (article: BlogArticleItem) => {
        router.post(
            `/dashboard/articulos/${article.id}/restaurar`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success("Artículo restaurado correctamente."),
            },
        );
    };

    const handleForceDelete = () => {
        if (!articleToDelete) return;
        setDeleting(true);

        router.delete(`/dashboard/articulos/${articleToDelete.id}/forzar-eliminacion`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Artículo eliminado permanentemente.");
                setArticleToDelete(null);
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <>
            <Head title="Artículos Archivados - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            ARTÍCULOS ARCHIVADOS
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            RESTAURA PUBLICACIONES ARCHIVADAS O ELIMÍNALAS DE FORMA PERMANENTE
                        </p>
                    </div>

                    <Link
                        href="/dashboard/articulos"
                        className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-xs hover:bg-slate-50 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Volver a Artículos</span>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {articles.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Archive className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                No hay artículos archivados
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                Los artículos que archives aparecerán aquí antes de poder eliminarse
                                definitivamente.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                    <tr>
                                        <th className="px-5 py-3.5">Artículo</th>
                                        <th className="px-5 py-3.5">Autor</th>
                                        <th className="px-5 py-3.5">Archivado</th>
                                        <th className="px-5 py-3.5 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {articles.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-5 py-4">
                                                <div className="font-bold text-slate-900 dark:text-white">
                                                    {item.title}
                                                </div>
                                                <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                                                    {item.short_description}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-xs font-medium">
                                                {item.author?.name ?? "—"}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-500">
                                                {item.deleted_at}
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                {can.manage && (
                                                    <div className="inline-flex items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="cursor-pointer rounded-xl"
                                                            onClick={() => handleRestore(item)}
                                                        >
                                                            <RotateCcw className="mr-1.5 size-3.5" />
                                                            Restaurar
                                                        </Button>

                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="sm"
                                                            className="cursor-pointer rounded-xl"
                                                            onClick={() => setArticleToDelete(item)}
                                                        >
                                                            <Trash2 className="mr-1.5 size-3.5" />
                                                            Eliminar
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

            <Dialog
                open={articleToDelete !== null}
                onOpenChange={(open) => !open && setArticleToDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Eliminar Artículo Permanentemente</DialogTitle>
                        <DialogDescription>
                            Esta acción no se puede deshacer. ¿Estás seguro de eliminar
                            definitivamente{" "}
                            <span className="font-semibold text-foreground">
                                {articleToDelete?.title}
                            </span>{" "}
                            y todos sus comentarios?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setArticleToDelete(null)}
                            disabled={deleting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleForceDelete}
                            disabled={deleting}
                        >
                            {deleting ? (
                                <>
                                    <Spinner className="mr-2 size-4" />
                                    Eliminando...
                                </>
                            ) : (
                                "Eliminar Permanentemente"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ArchivedArticlesIndex.layout = {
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
            title: "ARCHIVADOS",
            href: "/dashboard/articulos/archivados",
        },
    ],
};
