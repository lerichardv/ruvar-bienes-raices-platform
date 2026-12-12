import { ArrowUpRight, Check, ChevronDown, Link2, Share2 } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    buildFacebookShareUrl,
    buildLinkedInShareUrl,
    buildWhatsAppShareUrl,
    canUseMobileNativeShare,
    copyTextToClipboard,
    type SharePayload,
} from "@/lib/share";
import { cn } from "@/lib/utils";
import {
    FacebookIcon,
    InstagramIcon,
    LinkedInIcon,
    TikTokIcon,
    WhatsAppIcon,
} from "./social-icons";

export interface ShareDropdownProps {
    payload: SharePayload;
    entityLabel: string;
    variant?: "button" | "icon";
    size?: "sm" | "md" | "lg";
    label?: string;
    align?: "start" | "center" | "end";
    className?: string;
}

const BUTTON_SIZE_STYLES: Record<
    "sm" | "md" | "lg",
    { chamfer: string; padding: string; text: string }
> = {
    sm: {
        chamfer: "8px",
        padding: "px-3.5 py-2",
        text: "text-[11px] tracking-[0.14em]",
    },
    md: {
        chamfer: "10px",
        padding: "px-5 py-2.5",
        text: "text-xs tracking-[0.14em]",
    },
    lg: {
        chamfer: "12px",
        padding: "px-6 py-3.5",
        text: "text-xs sm:text-sm tracking-[0.15em]",
    },
};

const ICON_SIZE_STYLES: Record<"sm" | "md" | "lg", { chamfer: string; box: string }> = {
    sm: { chamfer: "8px", box: "min-h-8 min-w-8 size-8" },
    md: { chamfer: "10px", box: "min-h-[38px] min-w-[38px] size-[38px]" },
    lg: { chamfer: "12px", box: "min-h-11 min-w-11 size-11" },
};

let lastAnnouncement = "";

export function ShareDropdown({
    payload,
    entityLabel,
    variant = "button",
    size = "md",
    label = "Compartir",
    align = "end",
    className,
}: ShareDropdownProps) {
    const [copied, setCopied] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const resetTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (resetTimerRef.current !== null) {
                window.clearTimeout(resetTimerRef.current);
            }
        };
    }, []);

    const announceStatus = (message: string, markCopied: boolean) => {
        if (resetTimerRef.current !== null) {
            window.clearTimeout(resetTimerRef.current);
        }

        const deduped = message === lastAnnouncement ? `${message}\u00A0` : message;
        lastAnnouncement = deduped;

        setStatusMessage(deduped);
        setCopied(markCopied);

        resetTimerRef.current = window.setTimeout(() => {
            setCopied(false);
            setStatusMessage("");
            resetTimerRef.current = null;
        }, 2200);
    };

    const handleCopyLink = async () => {
        const ok = await copyTextToClipboard(payload.url);

        if (ok) {
            announceStatus("Enlace copiado al portapapeles.", true);
            toast.success("Enlace copiado al portapapeles.");
            return;
        }

        announceStatus("No se pudo copiar el enlace.", false);
        toast.error("No se pudo copiar el enlace. Intenta copiarlo desde la barra del navegador.");
    };

    const handleAppPlatformShare = async (
        platform: "Instagram" | "TikTok",
        destinationUrl: string,
    ) => {
        if (canUseMobileNativeShare()) {
            try {
                await navigator.share({
                    title: payload.title,
                    text: payload.text,
                    url: payload.url,
                });
                return;
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }
            }
        }

        const ok = await copyTextToClipboard(payload.url);
        const successMsg = `Enlace copiado. Pégalo en ${platform} para compartir.`;

        if (ok) {
            announceStatus(successMsg, true);
            toast.success(successMsg);
        } else {
            announceStatus(`Abriendo ${platform}.`, false);
            toast.info(`Abre ${platform} y comparte el enlace de esta página.`);
        }

        window.open(destinationUrl, "_blank", "noopener,noreferrer");
    };

    const facebookHref = buildFacebookShareUrl(payload.url);
    const linkedInHref = buildLinkedInShareUrl(payload.url);
    const whatsappHref = buildWhatsAppShareUrl(payload.text, payload.url);

    const buttonSize = BUTTON_SIZE_STYLES[size];
    const iconSize = ICON_SIZE_STYLES[size];

    const menuItemClass =
        "flex w-full cursor-pointer items-center gap-2.5 rounded-xs px-2.5 py-2 text-xs font-semibold text-slate-200 transition-colors focus:bg-white/10 focus:text-white data-[highlighted]:bg-white/10 data-[highlighted]:text-white";

    return (
        <span className={cn("inline-flex shrink-0", className)}>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    {variant === "icon" ? (
                        <button
                            type="button"
                            aria-label={`Compartir ${entityLabel}`}
                            title="Compartir"
                            style={{ touchAction: "manipulation" }}
                            className={cn(
                                "group/share relative inline-flex cursor-pointer items-center justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-400",
                                iconSize.box,
                            )}
                        >
                            <span
                                style={{ "--ruvar-chamfer": iconSize.chamfer } as CSSProperties}
                                className={cn(
                                    "ruvar-chamfer flex size-full p-[1px] transition-colors duration-200",
                                    copied
                                        ? "bg-emerald-400/80"
                                        : "bg-white/15 group-hover/share:bg-sky-400/60 group-data-[state=open]/share:bg-sky-400/80",
                                )}
                            >
                                <span
                                    className={cn(
                                        "ruvar-chamfer-inner flex size-full items-center justify-center transition-colors duration-200",
                                        copied
                                            ? "bg-emerald-950/90 text-emerald-300"
                                            : "bg-[#091224] text-slate-100 group-hover/share:bg-[#0f1f3a] group-hover/share:text-sky-200 group-data-[state=open]/share:bg-[#0f1f3a] group-data-[state=open]/share:text-sky-200",
                                    )}
                                >
                                    {copied ? (
                                        <Check className="size-4" aria-hidden="true" />
                                    ) : (
                                        <Share2 className="size-4" aria-hidden="true" />
                                    )}
                                </span>
                            </span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            style={{ touchAction: "manipulation" }}
                            className="group/share relative inline-flex w-full cursor-pointer items-center justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-400"
                        >
                            <span
                                style={{ "--ruvar-chamfer": buttonSize.chamfer } as CSSProperties}
                                className={cn(
                                    "ruvar-chamfer block w-full p-[1px] transition-colors duration-200",
                                    copied
                                        ? "bg-emerald-400/80"
                                        : "bg-white/25 group-hover/share:bg-sky-300/80 group-data-[state=open]/share:bg-sky-300",
                                )}
                            >
                                <span
                                    className={cn(
                                        "ruvar-chamfer-inner flex w-full items-center justify-center gap-2 font-extrabold uppercase whitespace-nowrap transition-colors duration-200",
                                        buttonSize.padding,
                                        buttonSize.text,
                                        copied
                                            ? "bg-emerald-950/90 text-emerald-300"
                                            : "bg-[#091224] text-white group-hover/share:bg-[#112440] group-hover/share:text-sky-200 group-data-[state=open]/share:bg-[#112440] group-data-[state=open]/share:text-sky-200",
                                    )}
                                >
                                    {copied ? (
                                        <Check className="size-4 shrink-0" aria-hidden="true" />
                                    ) : (
                                        <Share2 className="size-4 shrink-0" aria-hidden="true" />
                                    )}
                                    <span>{copied ? "Enlace Copiado" : label}</span>
                                    <ChevronDown
                                        className="size-3.5 shrink-0 opacity-75 transition-transform duration-150 group-data-[state=open]/share:rotate-180"
                                        aria-hidden="true"
                                    />
                                </span>
                            </span>
                        </button>
                    )}
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    align={align}
                    sideOffset={8}
                    collisionPadding={12}
                    style={{ colorScheme: "only dark" }}
                    className="ruvar-public-site dark w-60 rounded-sm border border-white/15 bg-[#091224]/95 p-1.5 text-slate-100 shadow-2xl shadow-black/75 backdrop-blur-xl duration-150 motion-reduce:animate-none"
                >
                    <DropdownMenuLabel className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                        Compartir en redes
                    </DropdownMenuLabel>

                    <DropdownMenuItem asChild className={menuItemClass}>
                        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                            <span className="flex size-5 shrink-0 items-center justify-center text-emerald-400">
                                <WhatsAppIcon className="size-4" />
                            </span>
                            <span className="flex-1">WhatsApp</span>
                            <ArrowUpRight className="size-3.5 text-slate-500" aria-hidden="true" />
                        </a>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className={menuItemClass}>
                        <a href={facebookHref} target="_blank" rel="noopener noreferrer">
                            <span className="flex size-5 shrink-0 items-center justify-center text-[#4599ff]">
                                <FacebookIcon className="size-4" />
                            </span>
                            <span className="flex-1">Facebook</span>
                            <ArrowUpRight className="size-3.5 text-slate-500" aria-hidden="true" />
                        </a>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        className={menuItemClass}
                        onSelect={() => {
                            void handleAppPlatformShare("Instagram", "https://www.instagram.com/");
                        }}
                    >
                        <span className="flex size-5 shrink-0 items-center justify-center text-pink-400">
                            <InstagramIcon className="size-4" />
                        </span>
                        <span className="flex-1">Instagram</span>
                        <ArrowUpRight className="size-3.5 text-slate-500" aria-hidden="true" />
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        className={menuItemClass}
                        onSelect={() => {
                            void handleAppPlatformShare("TikTok", "https://www.tiktok.com/");
                        }}
                    >
                        <span className="flex size-5 shrink-0 items-center justify-center text-cyan-300">
                            <TikTokIcon className="size-4" />
                        </span>
                        <span className="flex-1">TikTok</span>
                        <ArrowUpRight className="size-3.5 text-slate-500" aria-hidden="true" />
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className={menuItemClass}>
                        <a href={linkedInHref} target="_blank" rel="noopener noreferrer">
                            <span className="flex size-5 shrink-0 items-center justify-center text-sky-400">
                                <LinkedInIcon className="size-4" />
                            </span>
                            <span className="flex-1">LinkedIn</span>
                            <ArrowUpRight className="size-3.5 text-slate-500" aria-hidden="true" />
                        </a>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="my-1.5 bg-white/10" />

                    <DropdownMenuItem
                        className={menuItemClass}
                        onSelect={() => {
                            void handleCopyLink();
                        }}
                    >
                        <span
                            className={cn(
                                "flex size-5 shrink-0 items-center justify-center",
                                copied ? "text-emerald-400" : "text-slate-300",
                            )}
                        >
                            {copied ? (
                                <Check className="size-4" aria-hidden="true" />
                            ) : (
                                <Link2 className="size-4" aria-hidden="true" />
                            )}
                        </span>
                        <span className="flex-1">
                            {copied ? "Enlace copiado" : "Copiar enlace"}
                        </span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <span className="sr-only" role="status" aria-live="polite">
                {statusMessage}
            </span>
        </span>
    );
}
