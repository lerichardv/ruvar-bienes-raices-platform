import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, ArrowUpRight, Calendar, MessageSquare, Reply, Send, User } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import InputError from "@/components/input-error";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
} from "@/components/public";
import { RichTextContent } from "@/components/rich-text-content";
import { Spinner } from "@/components/ui/spinner";
import type { BlogArticleItem, BlogCommentItem } from "../dashboard/blog/types";

interface Props {
    article: BlogArticleItem;
    comments: BlogCommentItem[];
    relatedArticles: BlogArticleItem[];
}

export default function BlogShow({ article, comments }: Props) {
    const [replyingTo, setReplyingTo] = useState<BlogCommentItem | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        parent_id: "" as string | number,
        name: "",
        email: "",
        message: "",
    });

    const handleSubmitComment = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(`/blog/${article.slug}/comentarios`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    "Comentario enviado. Será visible una vez sea aprobado por moderación.",
                );
                reset();
                setReplyingTo(null);
            },
            onError: () => {
                toast.error("Revisa los campos del comentario.");
            },
        });
    };

    const startReply = (comment: BlogCommentItem) => {
        setReplyingTo(comment);
        setData("parent_id", comment.id);
        document.getElementById("comment-form")?.scrollIntoView({ behavior: "smooth" });
    };

    const fieldClass =
        "h-11 w-full rounded-sm border border-white/15 bg-[#060b16] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-hidden";

    return (
        <>
            <Head title={`${article.title} - Blog RUVAR`} />

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col overflow-x-clip bg-[#060b16] text-slate-100 antialiased"
            >
                <PublicNavbar variant="solid" />

                <main className="ruvar-page-enter mx-auto w-full max-w-4xl flex-1 space-y-10 px-6 py-12 md:px-12">
                    <div className="space-y-4">
                        <RuvarButton href="/blog" variant="subtle" size="sm">
                            <ArrowLeft className="size-3.5" />
                            <span>Volver al Blog</span>
                        </RuvarButton>

                        <div className="flex flex-wrap gap-2">
                            {article.categories.map((cat) => (
                                <RuvarBadge key={cat.id} tone="sky">
                                    {cat.name}
                                </RuvarBadge>
                            ))}
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                            {article.title}
                        </h1>

                        <p className="text-base leading-relaxed text-slate-300">
                            {article.short_description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                            {article.author && (
                                <Link
                                    href={
                                        article.author.slug
                                            ? `/blog/autores/${article.author.slug}`
                                            : "#"
                                    }
                                    className="inline-flex items-center gap-1.5 font-semibold text-sky-300 hover:underline"
                                >
                                    <User className="size-4" />
                                    <span>{article.author.name}</span>
                                    {article.author.profession && (
                                        <span className="text-slate-500">
                                            · {article.author.profession}
                                        </span>
                                    )}
                                </Link>
                            )}

                            {article.published_at && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="size-4" />
                                    <span>{article.published_at}</span>
                                </span>
                            )}
                        </div>
                    </div>

                    {article.featured_image_url && (
                        <div className="overflow-hidden rounded-sm border border-white/10">
                            <img
                                src={article.featured_image_url}
                                alt={article.title}
                                className="max-h-[460px] w-full object-cover"
                            />
                        </div>
                    )}

                    {/* Article Rich Content */}
                    <RuvarSurface chamfer="16px" innerClassName="p-6 sm:p-10">
                        <RichTextContent content={article.content ?? ""} />
                    </RuvarSurface>

                    {/* Author Card */}
                    {article.author?.slug && (
                        <RuvarSurface
                            chamfer="14px"
                            innerClassName="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
                        >
                            <div className="flex items-center gap-4">
                                {article.author.avatar_url ? (
                                    <img
                                        src={article.author.avatar_url}
                                        alt={article.author.name}
                                        className="size-14 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex size-14 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-300">
                                        <User className="size-6" />
                                    </div>
                                )}
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
                                        Escrito por
                                    </span>
                                    <h3 className="text-lg font-bold text-white">
                                        {article.author.name}
                                    </h3>
                                    <p className="text-xs text-slate-400">
                                        {article.author.profession}
                                        {article.author.company
                                            ? ` · ${article.author.company}`
                                            : ""}
                                    </p>
                                </div>
                            </div>

                            <RuvarButton
                                href={`/blog/autores/${article.author.slug}`}
                                variant="institutional"
                                size="sm"
                            >
                                <span>Ver perfil del autor</span>
                                <ArrowUpRight className="size-3.5" />
                            </RuvarButton>
                        </RuvarSurface>
                    )}

                    {/* Comments Section */}
                    <section className="space-y-6 pt-4">
                        <div className="flex items-center gap-2">
                            <MessageSquare className="size-5 text-sky-400" />
                            <h2 className="text-xl font-bold uppercase tracking-tight text-white">
                                Comentarios ({comments.length})
                            </h2>
                        </div>

                        {comments.length === 0 ? (
                            <p className="text-sm text-slate-400">
                                Sé el primero en comentar este artículo.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {comments.map((comment) => (
                                    <RuvarSurface
                                        key={comment.id}
                                        chamfer="12px"
                                        innerClassName="space-y-3 p-5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <span className="font-bold text-white">
                                                    {comment.name}
                                                </span>
                                                <span className="ml-2 text-xs text-slate-400">
                                                    {comment.created_at_human}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => startReply(comment)}
                                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
                                            >
                                                <Reply className="size-3.5" />
                                                <span>Responder</span>
                                            </button>
                                        </div>

                                        <p className="text-sm leading-relaxed text-slate-300">
                                            {comment.message}
                                        </p>

                                        {comment.replies.length > 0 && (
                                            <div className="mt-3 space-y-3 border-l-2 border-sky-400/30 pl-4">
                                                {comment.replies.map((reply) => (
                                                    <div key={reply.id} className="space-y-1">
                                                        <div className="text-xs">
                                                            <span className="font-bold text-white">
                                                                {reply.name}
                                                            </span>
                                                            <span className="ml-2 text-slate-400">
                                                                {reply.created_at_human}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-slate-300">
                                                            {reply.message}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </RuvarSurface>
                                ))}
                            </div>
                        )}

                        {/* Guest Comment / Reply Form */}
                        <RuvarSurface chamfer="14px" innerClassName="p-6">
                            <form
                                id="comment-form"
                                onSubmit={handleSubmitComment}
                                className="space-y-4"
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                                        {replyingTo
                                            ? `Respondiendo a ${replyingTo.name}`
                                            : "Deja un comentario"}
                                    </h3>
                                    {replyingTo && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setReplyingTo(null);
                                                setData("parent_id", "");
                                            }}
                                            className="cursor-pointer text-xs text-slate-400 hover:text-white"
                                        >
                                            Cancelar respuesta
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData("name", e.target.value)}
                                            placeholder="Tu nombre *"
                                            className={fieldClass}
                                            required
                                        />
                                        <InputError message={errors.name} className="mt-1" />
                                    </div>
                                    <div>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData("email", e.target.value)}
                                            placeholder="Tu correo electrónico *"
                                            className={fieldClass}
                                            required
                                        />
                                        <InputError message={errors.email} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <textarea
                                        rows={3}
                                        value={data.message}
                                        onChange={(e) => setData("message", e.target.value)}
                                        placeholder="Escribe tu comentario (será revisado antes de publicarse)..."
                                        className="w-full rounded-sm border border-white/15 bg-[#060b16] p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-hidden"
                                        required
                                    />
                                    <InputError message={errors.message} className="mt-1" />
                                </div>

                                <RuvarButton type="submit" variant="primary" disabled={processing}>
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        <Send className="size-4" />
                                    )}
                                    <span>Enviar Comentario</span>
                                </RuvarButton>
                            </form>
                        </RuvarSurface>
                    </section>
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
