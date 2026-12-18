import { Head, router, useForm } from "@inertiajs/react";
import { Check, Clock, MessageSquare, Reply, Trash2, X } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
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
import { type BlogCommentItem, COMMENT_STATUS_BADGE_CLASSES } from "../types";

interface Props {
    comments: BlogCommentItem[];
    stats: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    can: {
        manage: boolean;
    };
}

export default function ArticleCommentsIndex({ comments, stats, can }: Props) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [replyingTo, setReplyingTo] = useState<BlogCommentItem | null>(null);

    const replyForm = useForm({
        message: "",
    });

    const filtered = useMemo(() => {
        if (statusFilter === "all") return comments;
        return comments.filter((c) => c.status === statusFilter);
    }, [comments, statusFilter]);

    const handleApprove = (comment: BlogCommentItem) => {
        router.patch(
            `/dashboard/comentarios/${comment.id}/aprobar`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success("Comentario aprobado."),
            },
        );
    };

    const handleReject = (comment: BlogCommentItem) => {
        router.patch(
            `/dashboard/comentarios/${comment.id}/rechazar`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success("Comentario rechazado."),
            },
        );
    };

    const handleDelete = (comment: BlogCommentItem) => {
        router.delete(`/dashboard/comentarios/${comment.id}`, {
            preserveScroll: true,
            onSuccess: () => toast.success("Comentario eliminado."),
        });
    };

    const handleReplySubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!replyingTo) return;

        replyForm.post(`/dashboard/comentarios/${replyingTo.id}/responder`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Respuesta publicada.");
                replyForm.reset();
                setReplyingTo(null);
            },
        });
    };

    return (
        <>
            <Head title="Moderación de Comentarios - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                <div>
                    <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                        COMENTARIOS DEL BLOG
                    </h1>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        APRUEBA, RECHAZA O RESPONDE A LOS COMENTARIOS DE LOS VISITANTES
                    </p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <MessageSquare className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Total
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Clock className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Pendientes
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.pending}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <Check className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Aprobados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.approved}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                            <X className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Rechazados
                            </span>
                            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                                {stats.rejected}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#080d16] dark:text-slate-200"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="pending">Pendientes</option>
                        <option value="approved">Aprobados</option>
                        <option value="rejected">Rechazados</option>
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <MessageSquare className="size-7" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                                No hay comentarios en esta vista
                            </h2>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-white/5">
                            {filtered.map((comment) => (
                                <div
                                    key={comment.id}
                                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-bold text-slate-900 dark:text-white">
                                                {comment.name}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                ({comment.email})
                                            </span>
                                            <span
                                                className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${COMMENT_STATUS_BADGE_CLASSES[comment.status]}`}
                                            >
                                                {comment.status_label}
                                            </span>
                                            <span className="text-xs text-slate-400">
                                                {comment.created_at}
                                            </span>
                                        </div>

                                        {comment.article && (
                                            <div className="text-xs font-medium text-sky-600 dark:text-sky-400">
                                                Artículo: {comment.article.title}
                                            </div>
                                        )}

                                        <p className="text-sm text-slate-700 dark:text-slate-300">
                                            {comment.message}
                                        </p>
                                    </div>

                                    {can.manage && (
                                        <div className="flex shrink-0 items-center gap-1.5">
                                            {comment.status !== "approved" && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="cursor-pointer rounded-xl text-emerald-600"
                                                    onClick={() => handleApprove(comment)}
                                                >
                                                    <Check className="mr-1 size-3.5" />
                                                    Aprobar
                                                </Button>
                                            )}

                                            {comment.status !== "rejected" && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="cursor-pointer rounded-xl text-rose-600"
                                                    onClick={() => handleReject(comment)}
                                                >
                                                    <X className="mr-1 size-3.5" />
                                                    Rechazar
                                                </Button>
                                            )}

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="cursor-pointer rounded-xl"
                                                onClick={() => setReplyingTo(comment)}
                                            >
                                                <Reply className="mr-1 size-3.5" />
                                                Responder
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(comment)}
                                            >
                                                <Trash2 className="size-4 text-slate-400" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                open={replyingTo !== null}
                onOpenChange={(open) => !open && setReplyingTo(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Responder a {replyingTo?.name}</DialogTitle>
                        <DialogDescription>
                            Tu respuesta se publicará directamente en el artículo.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleReplySubmit} className="space-y-4">
                        <textarea
                            rows={4}
                            value={replyForm.data.message}
                            onChange={(e) => replyForm.setData("message", e.target.value)}
                            placeholder="Escribe tu respuesta..."
                            className="w-full rounded-xl border bg-background p-3 text-sm"
                            required
                        />
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setReplyingTo(null)}
                                disabled={replyForm.processing}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={replyForm.processing}>
                                {replyForm.processing ? <Spinner className="mr-2 size-4" /> : null}
                                Publicar Respuesta
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

ArticleCommentsIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "COMENTARIOS",
            href: "/dashboard/comentarios",
        },
    ],
};
