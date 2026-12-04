import type { SiteSettings } from "@/types/auth";

export function sanitizePhoneDigits(phone?: string | null): string {
    return (phone ?? "").trim().replace(/\D+/g, "");
}

export function buildWhatsAppChatHref(
    siteSettings: SiteSettings | undefined,
    message: string,
): string | null {
    const digits = sanitizePhoneDigits(siteSettings?.phone);

    if (digits.length === 0) {
        return null;
    }

    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoHref(
    siteSettings: SiteSettings | undefined,
    subject: string,
    body: string,
): string | null {
    const email = siteSettings?.email?.trim() ?? "";

    if (email.length === 0) {
        return null;
    }

    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppHref(
    siteSettings: SiteSettings | undefined,
    message: string,
): { href: string; isExternal: boolean; isWhatsApp: boolean } | null {
    const whatsappHref = buildWhatsAppChatHref(siteSettings, message);

    if (whatsappHref !== null) {
        return {
            href: whatsappHref,
            isExternal: true,
            isWhatsApp: true,
        };
    }

    const mailtoHref = buildMailtoHref(siteSettings, "Consulta RUVAR Bienes Raíces", message);

    if (mailtoHref !== null) {
        return {
            href: mailtoHref,
            isExternal: true,
            isWhatsApp: false,
        };
    }

    return null;
}

export function resolvePublicUrl(path: string): string {
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    if (typeof window !== "undefined" && window.location?.origin) {
        return `${window.location.origin}${path.startsWith("/") ? path : `/${path}`}`;
    }

    return path;
}

export const DEFAULT_OG_IMAGE_PATH = "/images/og-ruvar.jpg";

export function resolvePrimaryOgImage(entity: {
    seo_image_url?: string | null;
    cover_image_url?: string | null;
    images?: { url: string; is_cover: boolean }[];
}): string {
    if (entity.seo_image_url) {
        return resolvePublicUrl(entity.seo_image_url);
    }

    const coverUrl =
        entity.cover_image_url ??
        entity.images?.find((img) => img.is_cover)?.url ??
        entity.images?.[0]?.url ??
        null;

    return coverUrl ? resolvePublicUrl(coverUrl) : resolvePublicUrl(DEFAULT_OG_IMAGE_PATH);
}
