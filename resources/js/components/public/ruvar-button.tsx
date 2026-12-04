import { type InertiaLinkProps, Link } from "@inertiajs/react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RuvarButtonVariant = "primary" | "institutional" | "outline" | "subtle";
export type RuvarButtonSize = "sm" | "md" | "lg";

interface RuvarButtonBaseProps {
    children: ReactNode;
    variant?: RuvarButtonVariant;
    size?: RuvarButtonSize;
    className?: string;
    innerClassName?: string;
}

interface RuvarButtonAsButton extends RuvarButtonBaseProps {
    href?: undefined;
    type?: "button" | "submit" | "reset";
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    disabled?: boolean;
    "aria-label"?: string;
}

interface RuvarButtonAsLink extends RuvarButtonBaseProps {
    href: NonNullable<InertiaLinkProps["href"]>;
    external?: boolean;
    openInNewTab?: boolean;
    onClick?: (event: React.MouseEvent<Element>) => void;
    "aria-label"?: string;
}

export type RuvarButtonProps = RuvarButtonAsButton | RuvarButtonAsLink;

const SIZE_STYLES: Record<RuvarButtonSize, { chamfer: string; padding: string; text: string }> = {
    sm: {
        chamfer: "8px",
        padding: "px-4 py-2",
        text: "text-[11px] tracking-[0.14em]",
    },
    md: {
        chamfer: "10px",
        padding: "px-5 py-2.5",
        text: "text-xs tracking-[0.14em]",
    },
    lg: {
        chamfer: "12px",
        padding: "px-7 py-3.5",
        text: "text-xs sm:text-sm tracking-[0.15em]",
    },
};

const VARIANT_STYLES: Record<RuvarButtonVariant, { outer: string; inner: string }> = {
    primary: {
        outer: "bg-white group-hover:bg-sky-300 transition-colors duration-200",
        inner: "bg-white text-[#060b16] group-hover:bg-sky-300 group-hover:text-[#060b16] transition-colors duration-200",
    },
    institutional: {
        outer: "bg-white/25 group-hover:bg-sky-400/70 transition-colors duration-200",
        inner: "bg-[#0b1a30] text-white group-hover:bg-[#132645] transition-colors duration-200",
    },
    outline: {
        outer: "bg-white/25 group-hover:bg-white transition-colors duration-200",
        inner: "bg-[#060b16]/80 text-white backdrop-blur-md group-hover:bg-white group-hover:text-[#060b16] transition-colors duration-200",
    },
    subtle: {
        outer: "bg-white/15 group-hover:bg-sky-400/60 transition-colors duration-200",
        inner: "bg-[#091224] text-slate-100 group-hover:bg-[#0f1f3a] group-hover:text-sky-200 transition-colors duration-200",
    },
};

export function RuvarButton(props: RuvarButtonProps) {
    const { children, variant = "primary", size = "md", className, innerClassName } = props;

    const sizeConfig = SIZE_STYLES[size];
    const variantConfig = VARIANT_STYLES[variant];
    const chamferStyle = { "--ruvar-chamfer": sizeConfig.chamfer } as CSSProperties;

    const content = (
        <span
            style={chamferStyle}
            className={cn("ruvar-chamfer block w-full p-[1px]", variantConfig.outer)}
        >
            <span
                className={cn(
                    "ruvar-chamfer-inner flex w-full items-center justify-center gap-2.5 font-extrabold uppercase whitespace-nowrap",
                    sizeConfig.padding,
                    sizeConfig.text,
                    variantConfig.inner,
                    innerClassName,
                )}
            >
                {children}
            </span>
        </span>
    );

    const wrapperClass = cn(
        "group relative inline-flex cursor-pointer items-center justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-50",
        className,
    );

    if (props.href !== undefined) {
        const { href, external, openInNewTab, onClick } = props;
        const stringHref = typeof href === "string" ? href : null;
        const isAnchor = stringHref !== null && stringHref.startsWith("#");
        const isExternal =
            external ||
            openInNewTab ||
            (stringHref !== null &&
                (stringHref.startsWith("http://") ||
                    stringHref.startsWith("https://") ||
                    stringHref.startsWith("mailto:") ||
                    stringHref.startsWith("tel:")));

        if (stringHref !== null && (isAnchor || isExternal)) {
            return (
                <a
                    href={stringHref}
                    onClick={onClick}
                    target={openInNewTab ? "_blank" : undefined}
                    rel={openInNewTab ? "noopener noreferrer" : undefined}
                    aria-label={props["aria-label"]}
                    style={{ touchAction: "manipulation" }}
                    className={wrapperClass}
                >
                    {content}
                </a>
            );
        }

        return (
            <Link
                href={href}
                onClick={onClick}
                aria-label={props["aria-label"]}
                style={{ touchAction: "manipulation" }}
                className={wrapperClass}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type={props.type ?? "button"}
            onClick={props.onClick}
            disabled={props.disabled}
            aria-label={props["aria-label"]}
            style={{ touchAction: "manipulation" }}
            className={wrapperClass}
        >
            {content}
        </button>
    );
}

interface RuvarIconButtonProps {
    children: ReactNode;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    "aria-label": string;
    className?: string;
    size?: "sm" | "md";
    variant?: "outline" | "institutional";
}

export function RuvarIconButton({
    children,
    onClick,
    "aria-label": ariaLabel,
    className,
    size = "md",
    variant = "outline",
}: RuvarIconButtonProps) {
    const dimensions = size === "sm" ? "size-8" : "size-11";
    const chamfer = size === "sm" ? "6px" : "9px";
    const outerBg =
        variant === "outline"
            ? "bg-white/25 group-hover:bg-sky-300/80"
            : "bg-white/20 group-hover:bg-white/60";
    const innerBg =
        variant === "outline"
            ? "bg-[#060b16]/75 text-white backdrop-blur-md group-hover:bg-[#0b1a30] group-hover:text-sky-200"
            : "bg-[#0d1524] text-white group-hover:bg-[#132645]";

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel}
            style={{ touchAction: "manipulation" }}
            className={cn(
                "group relative inline-flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-400",
                dimensions,
                className,
            )}
        >
            <span
                style={{ "--ruvar-chamfer": chamfer } as CSSProperties}
                className={cn(
                    "ruvar-chamfer flex size-full p-[1px] transition-colors duration-200",
                    outerBg,
                )}
            >
                <span
                    className={cn(
                        "ruvar-chamfer-inner flex size-full items-center justify-center transition-colors duration-200",
                        innerBg,
                    )}
                >
                    {children}
                </span>
            </span>
        </button>
    );
}
