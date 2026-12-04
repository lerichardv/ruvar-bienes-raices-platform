import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CreateButtonTone = "primary" | "outline";

interface CreateButtonProps extends Omit<ComponentProps<typeof Button>, "children" | "variant"> {
    label: string;
    icon?: LucideIcon;
    tone?: CreateButtonTone;
    size?: "sm" | "default";
}

export function CreateButton({
    label,
    icon: Icon = Plus,
    tone = "primary",
    size = "default",
    className,
    type = "button",
    ...props
}: CreateButtonProps) {
    return (
        <Button
            type={type}
            size={size}
            variant={tone === "outline" ? "outline" : "default"}
            className={cn(
                "inline-flex cursor-pointer items-center justify-center rounded-xl font-bold tracking-wide transition-all",
                tone === "primary"
                    ? "bg-[#0b1a30] text-white shadow-xs hover:bg-[#15233c] hover:shadow dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    : "border-[#0b1a30]/20 bg-white text-[#0b1a30] shadow-2xs hover:bg-slate-100 dark:border-white/15 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700",
                size === "sm" ? "h-9 gap-1.5 px-3.5 text-xs" : "h-10 gap-2 px-5 text-xs",
                className,
            )}
            {...props}
        >
            <Icon className={cn("shrink-0 stroke-[2.5]", size === "sm" ? "size-3.5" : "size-4")} />
            <span>{label}</span>
        </Button>
    );
}
