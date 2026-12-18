import { Head, Link, router } from "@inertiajs/react";
import {
    Archive,
    CheckCircle2,
    Clock,
    Edit3,
    EyeOff,
    FileText,
    Globe,
    Plus,
    Search,
} from "lucide-react";
import { useMemo, useState } from "react";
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
import { TablePagination } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { dashboard } from "@/routes";
import {
    ARTICLE_STATUS_BADGE_CLASSES,
    type BlogArticleItem,
    type BlogCategoryItem,
} from "../types";
import { ArticleSheet } from "./article-sheet";

interface Props {
    articles: BlogArticleItem[];
    categories: BlogCategoryItem[];
    archivedCount: number;
    stats: {
        total: number;
        published: number;
        draft: number;
        unpublished: number;
    };
    can: {
        manage: boolean;
    };
}

export default function ArticlesIndex({ articles, categories, archivedCount, stats, can }: Props) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const [sheetOpen, setSheetOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState<BlogArticleItem | null>(null);
    const [articleToArchive, setArticleToArchive] = useState<BlogArticleItem | null>(null);
    const [archiving, setArchiving] = useState(false);

    const filtered = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return articles.filter((item) => {
            if (selectedStatus !== "all" && item.status !== selectedStatus) {
                return false;
            }
            if (!query) return true;

            const haystack = [
                item.title,
                item.short_description,
                item.author?.name ?? "",
                item.categories.map((c) => c.name).join(" "),
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(query);
        });
    }, [articles, searchQuery, selectedStatus]);

    const hasActiveFilters = searchQuery.trim() !== "" || selectedStatus !== "all";

    const paginated = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return filtered.slice(start, start + perPage);
    }, [filtered, currentPage, perPage]);

    const handleToggleStatus = (article: BlogArticleItem) => {
        router.patch(
            `/dashboard/articulos/${article.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success("Estado del artículo actualizado."),
            },
        );
    };

    const handleArchive = () => {
        if (!articleToArchive) return;
        setArchiving(true);

        router.delete(`/dashboard/articulos/${articleToArchive.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Artículo archivado correctamente.");
                setArticleToArchive(null);
            },
            onFinish: () => setArchiving(false),
        });
    };

    return (
        <>
            <Head title="Artículos del Blog - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            ARTÍCULOS DEL BLOG
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            REDACTA, ORGANIZA POR CATEGORÍAS, PUBLICA O ARCHIVA PUBLICACIONES DEL
                            BLOG
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/dashboard/articulos/archivados"
                            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-xs hover:bg-slate-50 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200"
                        >
                            <Archive className="size-4" />
                            <span>Archivados ({archivedCount})</span>
                        </Link>

                        {can.manage && (
                            <Button
                                type="button"
                                className="h-10 cursor-pointer rounded-xl"
                                onClick={() => {
                                    setEditingArticle(null);
                                    setSheetOpen(true);
                                }}
                            >
                                <Plus className="mr-1.5 size-4" />
                                Nuevo Artículo
                            </Button>
                        )}
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <FileText className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Total Artículos
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Publicados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.published}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Clock className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Borradores
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.draft}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <EyeOff className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                No Publicados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.unpublished}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                placeholder="Buscar por título, descripción, autor o categoría..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1a30] focus:bg-white focus:outline-hidden dark:border-white/10 dark:bg-[#080d16] dark:text-white dark:focus:border-sky-400"
                            />
                        </div>

                        <select
                            value={selectedStatus}
                            onChange={(e) => {
                                setSelectedStatus(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                        >
                            <option value="all">Todos los estados</option>
                            <option value="published">Publicados</option>
                            <option value="draft">Borradores</option>
                            <option value="unpublished">No publicados</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <FileText className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                {hasActiveFilters
                                    ? "No hay artículos que coincidan con tus filtros"
                                    : "Aún no hay artículos registrados"}
                            </h2>
                            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                                Crea un artículo para comenzar a publicar contenido en el blog.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#0a1220]">
                                        <tr>
                                            <th className="px-5 py-3.5">Artículo</th>
                                            <th className="px-5 py-3.5">Autor</th>
                                            <th className="px-5 py-3.5">Categorías</th>
                                            <th className="px-5 py-3.5">Estado</th>
                                            <th className="px-5 py-3.5 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {paginated.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-bold text-slate-900 dark:text-white">
                                                        {item.title}
                                                    </div>
                                                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                                                        {item.short_description}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                                                    {item.author?.name ?? "—"}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {item.categories.map((cat) => (
                                                            <span
                                                                key={cat.id}
                                                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium dark:border-white/10 dark:bg-white/5"
                                                            >
                                                                {cat.name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ARTICLE_STATUS_BADGE_CLASSES[item.status]}`}
                                                    >
                                                        {item.status_label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        {item.status === "published" && (
                                                            <a
                                                                href={`/blog/${item.slug}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                                                                title="Ver en Blog"
                                                            >
                                                                <Globe className="size-4" />
                                                            </a>
                                                        )}

                                                        {can.manage && (
                                                            <>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="cursor-pointer rounded-xl"
                                                                    onClick={() =>
                                                                        handleToggleStatus(item)
                                                                    }
                                                                >
                                                                    {item.status === "published"
                                                                        ? "Despublicar"
                                                                        : "Publicar"}
                                                                </Button>

                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="cursor-pointer rounded-xl"
                                                                    onClick={() => {
                                                                        setEditingArticle(item);
                                                                        setSheetOpen(true);
                                                                    }}
                                                                    title="Editar"
                                                                >
                                                                    <Edit3 className="size-4" />
                                                                </Button>

                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="cursor-pointer rounded-xl"
                                                                    onClick={() =>
                                                                        setArticleToArchive(item)
                                                                    }
                                                                    title="Archivar"
                                                                >
                                                                    <Archive className="size-4 text-slate-400" />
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

                            <div className="border-t border-slate-100 px-5 py-3.5 dark:border-white/10">
                                <TablePagination
                                    totalItems={filtered.length}
                                    currentPage={currentPage}
                                    perPage={perPage}
                                    onPageChange={setCurrentPage}
                                    onPerPageChange={(next) => {
                                        setPerPage(next);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            <ArticleSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                article={editingArticle}
                categories={categories}
            />

            <Dialog
                open={articleToArchive !== null}
                onOpenChange={(open) => !open && setArticleToArchive(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Archivar Artículo</DialogTitle>
                        <DialogDescription>
                            El artículo{" "}
                            <span className="font-semibold text-foreground">
                                {articleToArchive?.title}
                            </span>{" "}
                            se moverá a la papelera de archivados. Solo desde allí podrá eliminarse
                            permanentemente.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setArticleToArchive(null)}
                            disabled={archiving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleArchive}
                            disabled={archiving}
                        >
                            {archiving ? (
                                <>
                                    <Spinner className="mr-2 size-4" />
                                    Archivando...
                                </>
                            ) : (
                                "Archivar"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ArticlesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "ARTÍCULOS",
            href: "/dashboard/articulos",
        },
    ],
};
