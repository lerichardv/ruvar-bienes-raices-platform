import { Head, Link, router } from "@inertiajs/react";
import { ArrowUpRight, Calendar, FolderOpen, Search, User } from "lucide-react";
import { useState } from "react";
import {
    PublicFooter,
    PublicNavbar,
    RuvarBadge,
    RuvarButton,
    RuvarSurface,
} from "@/components/public";
import type { BlogArticleItem, BlogCategoryItem } from "../dashboard/blog/types";

interface Props {
    articles: BlogArticleItem[];
    categories: BlogCategoryItem[];
    filters: {
        q: string;
        categoria: string;
    };
}

export default function BlogIndex({ articles, categories, filters }: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.q || "");

    const applyFilter = (nextQuery: string, nextCategory: string) => {
        router.get(
            "/blog",
            {
                ...(nextQuery.trim() ? { q: nextQuery.trim() } : {}),
                ...(nextCategory ? { categoria: nextCategory } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Blog Inmobiliario - Ruvar Bienes Raíces" />

            <div
                style={{ colorScheme: "only dark" }}
                className="ruvar-public-site dark flex min-h-screen flex-col overflow-x-clip bg-[#060b16] text-slate-100 antialiased"
            >
                <PublicNavbar variant="solid" />

                <main className="ruvar-page-enter mx-auto w-full max-w-6xl flex-1 space-y-10 px-6 py-12 md:px-12">
                    {/* Hero Header */}
                    <div className="space-y-4">
                        <RuvarBadge tone="sky">
                            <FolderOpen className="size-3.5" />
                            <span>Blog RUVAR</span>
                        </RuvarBadge>
                        <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Artículos y Tendencias
                        </h1>
                        <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
                            Guías de inversión, consejos hipotecarios y novedades del mercado
                            inmobiliario redactadas por nuestros especialistas.
                        </p>
                    </div>

                    {/* Search & Category Pills */}
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilter(searchQuery, "")}
                                className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                                    !filters.categoria
                                        ? "border-sky-400 bg-sky-500/20 text-white"
                                        : "border-white/15 bg-[#091224] text-slate-400 hover:text-white"
                                }`}
                            >
                                Todas
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => applyFilter(searchQuery, cat.slug)}
                                    className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                                        filters.categoria === cat.slug
                                            ? "border-sky-400 bg-sky-500/20 text-white"
                                            : "border-white/15 bg-[#091224] text-slate-400 hover:text-white"
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter(searchQuery, filters.categoria);
                            }}
                            className="relative w-full lg:w-72"
                        >
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar artículos..."
                                className="h-10 w-full rounded-sm border border-white/15 bg-[#091224] pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-hidden"
                            />
                        </form>
                    </div>

                    {/* Articles Grid */}
                    {articles.length === 0 ? (
                        <RuvarSurface chamfer="16px" innerClassName="p-12 text-center">
                            <p className="text-sm text-slate-400">
                                No hay artículos publicados que coincidan con tu búsqueda.
                            </p>
                        </RuvarSurface>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {articles.map((article) => (
                                <RuvarSurface
                                    key={article.id}
                                    chamfer="16px"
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
                                        <div className="flex flex-wrap gap-1.5">
                                            {article.categories.map((cat) => (
                                                <RuvarBadge key={cat.id} tone="sky">
                                                    {cat.name}
                                                </RuvarBadge>
                                            ))}
                                        </div>

                                        <Link href={`/blog/${article.slug}`}>
                                            <h2 className="text-lg font-bold leading-snug text-white transition-colors hover:text-sky-300">
                                                {article.title}
                                            </h2>
                                        </Link>

                                        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
                                            {article.short_description}
                                        </p>

                                        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                                            <div className="flex items-center gap-3">
                                                {article.author && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <User className="size-3.5 text-sky-400" />
                                                        {article.author.name}
                                                    </span>
                                                )}
                                                {article.published_at && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Calendar className="size-3.5" />
                                                        {article.published_at}
                                                    </span>
                                                )}
                                            </div>

                                            <RuvarButton
                                                href={`/blog/${article.slug}`}
                                                variant="subtle"
                                                size="sm"
                                            >
                                                <span>Leer</span>
                                                <ArrowUpRight className="size-3.5" />
                                            </RuvarButton>
                                        </div>
                                    </div>
                                </RuvarSurface>
                            ))}
                        </div>
                    )}
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
