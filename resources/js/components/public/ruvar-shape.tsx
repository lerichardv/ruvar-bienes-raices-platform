import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RuvarBadgeTone = "neutral" | "emerald" | "sky" | "solid-emerald" | "dark";

interface RuvarBadgeProps {
    children: ReactNode;
    tone?: RuvarBadgeTone;
    className?: string;
    chamfer?: string;
}

const BADGE_TONES: Record<RuvarBadgeTone, { outer: string; inner: string }> = {
    neutral: {
        outer: "bg-white/15",
        inner: "bg-[#0b1528]/90 text-slate-200 backdrop-blur-md",
    },
    emerald: {
        outer: "bg-emerald-400/35",
        inner: "bg-emerald-950/85 text-emerald-300 backdrop-blur-md",
    },
    sky: {
        outer: "bg-sky-400/35",
        inner: "bg-sky-950/85 text-sky-300 backdrop-blur-md",
    },
    "solid-emerald": {
        outer: "bg-emerald-400",
        inner: "bg-emerald-500 text-slate-950",
    },
    dark: {
        outer: "bg-white/20",
        inner: "bg-[#060b16]/85 text-slate-100 backdrop-blur-md",
    },
};

export function RuvarBadge({
    children,
    tone = "neutral",
    className,
    chamfer = "6px",
}: RuvarBadgeProps) {
    const toneStyle = BADGE_TONES[tone];

    return (
        <span
            style={{ "--ruvar-chamfer": chamfer } as CSSProperties}
            className={cn("ruvar-chamfer inline-flex p-[1px]", toneStyle.outer, className)}
        >
            <span
                className={cn(
                    "ruvar-chamfer-inner inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em]",
                    toneStyle.inner,
                )}
            >
                {children}
            </span>
        </span>
    );
}

interface RuvarSurfaceProps {
    children: ReactNode;
    className?: string;
    innerClassName?: string;
    chamfer?: string;
    interactive?: boolean;
}

export function RuvarSurface({
    children,
    className,
    innerClassName,
    chamfer = "16px",
    interactive = false,
}: RuvarSurfaceProps) {
    return (
        <div
            style={{ "--ruvar-chamfer": chamfer } as CSSProperties}
            className={cn(
                "ruvar-chamfer p-[1px] transition-colors duration-300",
                interactive ? "bg-white/12 group-hover:bg-sky-400/45" : "bg-white/12",
                className,
            )}
        >
            <div className={cn("ruvar-chamfer-inner size-full bg-[#0d1524]", innerClassName)}>
                {children}
            </div>
        </div>
    );
}

interface RuvarTabButtonProps {
    children: ReactNode;
    selected: boolean;
    onClick: () => void;
    className?: string;
}

export function RuvarTabButton({ children, selected, onClick, className }: RuvarTabButtonProps) {
    return (
        <button
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={onClick}
            style={{ touchAction: "manipulation" }}
            className={cn(
                "group relative inline-flex cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                className,
            )}
        >
            <span
                style={{ "--ruvar-chamfer": "8px" } as CSSProperties}
                className={cn(
                    "ruvar-chamfer inline-flex p-[1px] transition-colors duration-200",
                    selected ? "bg-white" : "bg-transparent group-hover:bg-white/20",
                )}
            >
                <span
                    className={cn(
                        "ruvar-chamfer-inner inline-flex items-center gap-2 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] transition-colors duration-200",
                        selected
                            ? "bg-white text-[#060b16]"
                            : "bg-transparent text-slate-300 group-hover:bg-white/5 group-hover:text-white",
                    )}
                >
                    {children}
                </span>
            </span>
        </button>
    );
}
