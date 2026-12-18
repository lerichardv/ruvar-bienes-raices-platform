import { resolvePublicUrl } from "@/lib/whatsapp";
import { formatPropertyPrice, type ProjectItem, type PropertyItem } from "@/types/real-estate";

export interface SharePayload {
    title: string;
    text: string;
    url: string;
}

export function buildProjectSharePayload(project: ProjectItem): SharePayload {
    const url = resolvePublicUrl(`/proyectos/${project.slug}`);
    const locationSuffix = project.location ? ` en ${project.location}` : "";

    return {
        title: `${project.name} - Ruvar Bienes Raíces`,
        text: `Descubre el proyecto ${project.name}${locationSuffix} en RUVAR Bienes Raíces.`,
        url,
    };
}

export function buildPropertySharePayload(property: PropertyItem): SharePayload {
    const path =
        property.property_type === "local"
            ? `/locales/${property.slug}`
            : `/propiedades/${property.slug}`;
    const url = resolvePublicUrl(path);
    const effectivePrice =
        property.has_deal && property.deal_price !== null
            ? formatPropertyPrice(property.deal_price, property.currency, property.listing_type)
            : formatPropertyPrice(property.price, property.currency, property.listing_type);
    const location = property.address?.trim() || property.project?.location || null;
    const locationSuffix = location ? ` · ${location}` : "";

    return {
        title: `${property.name} - Ruvar Bienes Raíces`,
        text: `${property.name} (${property.listing_type_label}) — ${effectivePrice}${locationSuffix} en RUVAR Bienes Raíces.`,
        url,
    };
}

export function buildFacebookShareUrl(url: string): string {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function buildLinkedInShareUrl(url: string): string {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

export function buildWhatsAppShareUrl(text: string, url: string): string {
    return `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`;
}

function legacyCopyText(text: string): boolean {
    if (typeof document === "undefined") {
        return false;
    }

    const previousFocus =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const field = Object.assign(document.createElement("textarea"), { value: text });
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none;";
    document.body.append(field);
    field.select();

    try {
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        field.remove();
        previousFocus?.focus({ preventScroll: true });
    }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
    if (!text) {
        return false;
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Fall back to legacy execCommand copy below
        }
    }

    return legacyCopyText(text);
}

export function canUseMobileNativeShare(): boolean {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
        return false;
    }

    return typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
}
