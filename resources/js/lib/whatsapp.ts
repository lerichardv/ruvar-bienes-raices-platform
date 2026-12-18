import type { SiteSettings, WhatsAppNumberConfig } from "@/types/auth";

const WHATSAPP_RR_STORAGE_KEY = "ruvar_whatsapp_rr_index";
let memoryRoundRobinIndex = 0;

export function sanitizePhoneDigits(phone?: string | null): string {
    return (phone ?? "").trim().replace(/\D+/g, "");
}

function getValidWhatsAppNumbers(siteSettings: SiteSettings | undefined): WhatsAppNumberConfig[] {
    const list = siteSettings?.whatsapp_numbers ?? [];
    return list.filter(
        (item) =>
            sanitizePhoneDigits(item.country_code).length > 0 &&
            sanitizePhoneDigits(item.number).length >= 6,
    );
}

export function hasWhatsAppNumbers(siteSettings: SiteSettings | undefined): boolean {
    return (
        getValidWhatsAppNumbers(siteSettings).length > 0 ||
        sanitizePhoneDigits(siteSettings?.phone).length > 0
    );
}

function readRoundRobinIndex(): number {
    if (typeof window === "undefined") {
        return memoryRoundRobinIndex;
    }

    try {
        const raw = window.localStorage.getItem(WHATSAPP_RR_STORAGE_KEY);
        const parsed = raw !== null ? Number.parseInt(raw, 10) : 0;
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
        return memoryRoundRobinIndex;
    }
}

function writeRoundRobinIndex(nextIndex: number): void {
    memoryRoundRobinIndex = nextIndex;
    if (typeof window === "undefined") {
        return;
    }

    try {
        window.localStorage.setItem(WHATSAPP_RR_STORAGE_KEY, String(nextIndex));
    } catch {
        // Ignore storage errors in restricted browsing contexts
    }
}

export function buildRoundRobinWhatsAppHref(
    siteSettings: SiteSettings | undefined,
    message: string,
): string | null {
    const validNumbers = getValidWhatsAppNumbers(siteSettings);

    if (validNumbers.length > 0) {
        const currentIndex = readRoundRobinIndex();
        const selected = validNumbers[currentIndex % validNumbers.length];
        writeRoundRobinIndex((currentIndex + 1) % validNumbers.length);

        const fullDigits = `${sanitizePhoneDigits(selected.country_code)}${sanitizePhoneDigits(selected.number)}`;
        if (fullDigits.length > 0) {
            return `https://wa.me/${fullDigits}?text=${encodeURIComponent(message)}`;
        }
    }

    return buildWhatsAppChatHref(siteSettings, message);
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
