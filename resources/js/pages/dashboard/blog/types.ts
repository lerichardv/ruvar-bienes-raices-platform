export type ArticleStatusValue = "draft" | "published" | "unpublished";

export type CommentStatusValue = "pending" | "approved" | "rejected";

export interface BlogCategoryItem {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    articles_count?: number;
}

export interface BlogAuthorSummary {
    id: number;
    name: string;
    slug: string | null;
    profession: string | null;
    company: string | null;
    avatar_url: string | null;
}

export interface BlogAuthorItem {
    id: number;
    user_id: number;
    name: string;
    email: string;
    slug: string;
    avatar_url: string | null;
    profession: string;
    company: string | null;
    phone: string | null;
    public_email: string | null;
    bio: string | null;
    facebook_url: string | null;
    instagram_url: string | null;
    linkedin_url: string | null;
    x_url: string | null;
    whatsapp: string | null;
    is_active: boolean;
    articles_count: number;
}

export interface BlogArticleItem {
    id: number;
    author_id: number;
    author: BlogAuthorSummary | null;
    title: string;
    slug: string;
    short_description: string;
    content: string | null;
    featured_image_url: string | null;
    status: ArticleStatusValue;
    status_label: string;
    categories: Array<{ id: number; name: string; slug: string }>;
    category_ids: number[];
    comments_count: number;
    published_at: string | null;
    published_at_human: string | null;
    created_at: string;
    deleted_at: string | null;
}

export interface BlogCommentItem {
    id: number;
    article_id: number;
    parent_id: number | null;
    name: string;
    email: string;
    message: string;
    status: CommentStatusValue;
    status_label: string;
    created_at: string;
    created_at_human: string;
    article: {
        id: number;
        title: string;
        slug: string;
    } | null;
    replies: BlogCommentItem[];
}

export const ARTICLE_STATUS_BADGE_CLASSES: Record<ArticleStatusValue, string> = {
    published:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    draft: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    unpublished:
        "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export const COMMENT_STATUS_BADGE_CLASSES: Record<CommentStatusValue, string> = {
    pending:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    approved:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    rejected:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
};
