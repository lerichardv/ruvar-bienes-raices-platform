import { usePage } from "@inertiajs/react";
import { buildRoundRobinWhatsAppHref, hasWhatsAppNumbers } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/auth";
import { WhatsAppIcon } from "./social-icons";

const DEFAULT_FLOATING_WHATSAPP_MESSAGE =
    "¡Hola! Me gustaría recibir información sobre las propiedades y proyectos de RUVAR Bienes Raíces.";

export function FloatingWhatsAppButton() {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;

    if (!hasWhatsAppNumbers(siteSettings)) {
        return null;
    }

    const handleClick = () => {
        const href = buildRoundRobinWhatsAppHref(siteSettings, DEFAULT_FLOATING_WHATSAPP_MESSAGE);
        if (href) {
            window.open(href, "_blank", "noopener,noreferrer");
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label="Contactar por WhatsApp"
            title="Escríbenos por WhatsApp"
            className="ruvar-whatsapp-float fixed right-5 bottom-5 z-40 inline-flex size-14 cursor-pointer items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-6px_rgba(37,211,102,0.65)] ring-2 ring-white/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1ebe5d] hover:shadow-[0_16px_36px_-6px_rgba(37,211,102,0.8)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50 sm:right-6 sm:bottom-6"
        >
            <WhatsAppIcon className="size-7" />
        </button>
    );
}
