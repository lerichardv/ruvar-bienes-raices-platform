import { Head, router } from "@inertiajs/react";
import { Edit3, Globe, Plus, Power, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dashboard } from "@/routes";
import type { BlogAuthorItem } from "../types";
import type { AuthorUserOption } from "./author-form";
import { AuthorSheet } from "./author-sheet";

interface Props {
    authors: BlogAuthorItem[];
    availableUsers: AuthorUserOption[];
    can: {
        manage: boolean;
    };
}

export default function AuthorsIndex({ authors, availableUsers, can }: Props) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [editingAuthor, setEditingAuthor] = useState<BlogAuthorItem | null>(null);

    const openCreate = () => {
        setEditingAuthor(null);
        setSheetOpen(true);
    };

    const openEdit = (author: BlogAuthorItem) => {
        setEditingAuthor(author);
        setSheetOpen(true);
    };

    const handleToggleStatus = (author: BlogAuthorItem) => {
        router.patch(
            `/dashboard/autores/${author.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success("Estado del autor actualizado."),
            },
        );
    };

    return (
        <>
            <Head title="Autores del Blog - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            AUTORES DEL BLOG
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            CONECTA USUARIOS EXISTENTES CON SU PERFIL PÚBLICO DE AUTOR Y REDES
                            SOCIALES
                        </p>
                    </div>

                    {can.manage && (
                        <Button
                            type="button"
                            className="h-10 w-fit cursor-pointer rounded-xl"
                            onClick={openCreate}
                        >
                            <Plus className="mr-1.5 size-4" />
                            Nuevo Autor
                        </Button>
                    )}
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {authors.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <Users className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                Aún no hay autores registrados
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                Vincula un usuario existente para publicar su perfil de autor en el
                                blog.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                    <tr>
                                        <th className="px-5 py-3.5">Usuario Conectado</th>
                                        <th className="px-5 py-3.5">Profesión / Empresa</th>
                                        <th className="px-5 py-3.5">Contacto</th>
                                        <th className="px-5 py-3.5">Artículos</th>
                                        <th className="px-5 py-3.5">Estado</th>
                                        <th className="px-5 py-3.5 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {authors.map((author) => (
                                        <tr key={author.id}>
                                            <td className="px-5 py-4">
                                                <div className="font-bold text-slate-900 dark:text-white">
                                                    {author.name}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {author.email}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="font-medium text-slate-800 dark:text-slate-100">
                                                    {author.profession}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {author.company || "—"}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-500">
                                                <div>{author.phone || "—"}</div>
                                                <div>{author.public_email || author.email}</div>
                                            </td>
                                            <td className="px-5 py-4 font-bold tabular-nums">
                                                {author.articles_count}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                        author.is_active
                                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                            : "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                                    }`}
                                                >
                                                    {author.is_active ? "Activo" : "Inactivo"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    {author.is_active && (
                                                        <a
                                                            href={`/blog/autores/${author.slug}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                                                            title="Ver perfil público"
                                                        >
                                                            <Globe className="size-4" />
                                                        </a>
                                                    )}

                                                    {can.manage && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => openEdit(author)}
                                                            >
                                                                <Edit3 className="size-4" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    handleToggleStatus(author)
                                                                }
                                                            >
                                                                <Power className="size-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <AuthorSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                author={editingAuthor}
                availableUsers={availableUsers}
            />
        </>
    );
}

AuthorsIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "AUTORES",
            href: "/dashboard/autores",
        },
    ],
};
