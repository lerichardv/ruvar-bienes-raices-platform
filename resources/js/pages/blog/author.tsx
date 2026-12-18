import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowUpRight,
    Briefcase,
    Building2,
    Mail,
    MessageCircle,
    Phone,
    User,
} from "lucide-react";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
} from "@/components/public";
import type { BlogArticleItem, BlogAuthorItem } from "../dashboard/blog/types";

interface Props {
    author: BlogAuthorItem;
    articles: BlogArticleItem[];
}

export default function BlogAuthorShow({ author, articles }: Props) {
    const socialLinks = [
        { label: "Facebook", url: author.facebook_url },
        { label: "Instagram", url: author.instagram_url },
        { label: "LinkedIn", url: author.linkedin_url },
        { label: "X", url: author.x_url },
    ].filter((s): s is { label: string; url: string } => Boolean(s.url));

    const whatsappHref = author.whatsapp
        ? `https://wa.me/${author.whatsapp.replace(/\D+/g, "")}`
        : null;

    return (
        <>
            <Head title={`${author.name} - Autor en Ruvar Bienes Raíces`} />

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col overflow-x-clip bg-[#060b16] text-slate-100 antialiased"
            >
                <PublicNavbar variant="solid" />

                <main className="ruvar-page-enter mx-auto w-full max-w-5xl flex-1 space-y-10 px-6 py-12 md:px-12">
                    <RuvarButton href="/blog" variant="subtle" size="sm">
                        <ArrowLeft className="size-3.5" />
                        <span>Volver al Blog</span>
                    </RuvarButton>

                    {/* Author Profile Card */}
                    <RuvarSurface chamfer="18px" innerClassName="space-y-6 p-6 sm:p-10">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                            {author.avatar_url ? (
                                <img
                                    src={author.avatar_url}
                                    alt={author.name}
                                    className="size-24 rounded-full object-cover"
                                />
                            ) : (
                                <div className="flex size-24 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-300">
                                    <User className="size-10" />
                                </div>
                            )}

                            <div className="space-y-2">
                                <RuvarBadge tone="sky">Autor del Blog</RuvarBadge>
                                <h1 className="text-3xl font-bold uppercase tracking-tight text-white">
                                    {author.name}
                                </h1>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Briefcase className="size-4 text-sky-400" />
                                        {author.profession}
                                    </span>
                                    {author.company && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Building2 className="size-4 text-sky-400" />
                                            {author.company}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {author.bio && (
                            <p className="text-sm leading-relaxed text-slate-300">{author.bio}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs">
                            {author.phone && (
                                <a
                                    href={`tel:${author.phone}`}
                                    className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 text-slate-200 hover:border-sky-400"
                                >
                                    <Phone className="size-3.5 text-sky-400" />
                                    <span>{author.phone}</span>
                                </a>
                            )}

                            {(author.public_email || author.email) && (
                                <a
                                    href={`mailto:${author.public_email || author.email}`}
                                    className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 text-slate-200 hover:border-sky-400"
                                >
                                    <Mail className="size-3.5 text-sky-400" />
                                    <span>{author.public_email || author.email}</span>
                                </a>
                            )}

                            {whatsappHref && (
                                <RuvarButton
                                    href={whatsappHref}
                                    openInNewTab
                                    variant="primary"
                                    size="sm"
                                >
                                    <MessageCircle className="size-3.5 text-emerald-700" />
                                    <span>WhatsApp</span>
                                </RuvarButton>
                            )}

                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-3 py-2 font-semibold text-sky-300 hover:border-sky-400"
                                >
                                    <span>{social.label}</span>
                                    <ArrowUpRight className="size-3.5" />
                                </a>
                            ))}
                        </div>
                    </RuvarSurface>

                    {/* Author Articles */}
                    <section className="space-y-5">
                        <h2 className="text-xl font-bold uppercase tracking-tight text-white">
                            Artículos de {author.name} ({articles.length})
                        </h2>

                        {articles.length === 0 ? (
                            <p className="text-sm text-slate-400">
                                Este autor aún no tiene artículos publicados.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {articles.map((article) => (
                                    <RuvarSurface
                                        key={article.id}
                                        chamfer="14px"
                                        innerClassName="flex h-full flex-col overflow-hidden"
                                    >
                                        {article.featured_image_url && (
                                            <Link
                                                href={`/blog/${article.slug}`}
                                                className="block aspect-[16/10] overflow-hidden bg-[#070e1c]"
                                            >
                                                <img
                                                    src={article.featured_image_url}
                                                    alt={article.title}
                                                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                                                />
                                            </Link>
                                        )}

                                        <div className="flex flex-1 flex-col gap-3 p-6">
                                            {article.categories.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {article.categories.map((cat) => (
                                                        <RuvarBadge key={cat.id} tone="sky">
                                                            {cat.name}
                                                        </RuvarBadge>
                                                    ))}
                                                </div>
                                            )}
                                            <Link href={`/blog/${article.slug}`}>
                                                <h3 className="text-lg font-bold text-white hover:text-sky-300">
                                                    {article.title}
                                                </h3>
                                            </Link>
                                            <p className="line-clamp-2 flex-1 text-sm text-slate-400">
                                                {article.short_description}
                                            </p>
                                            <div className="pt-2">
                                                <RuvarButton
                                                    href={`/blog/${article.slug}`}
                                                    variant="subtle"
                                                    size="sm"
                                                >
                                                    <span>Leer artículo</span>
                                                    <ArrowUpRight className="size-3.5" />
                                                </RuvarButton>
                                            </div>
                                        </div>
                                    </RuvarSurface>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
