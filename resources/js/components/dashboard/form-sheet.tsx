import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type FormSheetSize = "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

const SIZE_CLASSES: Record<FormSheetSize, string> = {
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-xl md:max-w-2xl",
    "3xl": "sm:max-w-2xl lg:max-w-3xl",
    "4xl": "sm:max-w-3xl lg:max-w-4xl",
};

interface FormSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    formId: string;
    submitLabel: ReactNode;
    submitIcon?: ReactNode;
    cancelLabel?: string;
    processing?: boolean;
    submitDisabled?: boolean;
    size?: FormSheetSize;
    contentClassName?: string;
    children: ReactNode;
}

export function FormSheet({
    open,
    onOpenChange,
    title,
    description,
    formId,
    submitLabel,
    submitIcon,
    cancelLabel = "Cancelar",
    processing = false,
    submitDisabled = false,
    size = "xl",
    contentClassName,
    children,
}: FormSheetProps) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className={cn(
                    "flex w-full flex-col gap-0 bg-white p-0 dark:bg-[#0d1627]",
                    SIZE_CLASSES[size],
                )}
            >
                <SheetHeader className="shrink-0 border-b border-slate-100 px-6 py-5 text-left dark:border-white/10">
                    <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                        {title}
                    </SheetTitle>
                    {description ? (
                        <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                            {description}
                        </SheetDescription>
                    ) : null}
                </SheetHeader>

                <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-5", contentClassName)}>
                    {children}
                </div>

                <SheetFooter className="mt-0 shrink-0 border-t border-slate-100 bg-muted/20 px-6 py-4 dark:border-white/10">
                    <div className="flex w-full flex-row flex-wrap items-center justify-end gap-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="cursor-pointer rounded-xl border-slate-200 px-4 py-2 text-xs hover:bg-slate-50 dark:border-slate-700"
                        >
                            {cancelLabel}
                        </Button>
                        <Button
                            type="submit"
                            form={formId}
                            disabled={processing || submitDisabled}
                            className="cursor-pointer rounded-xl bg-[#0b1a30] px-6 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#15233c] dark:bg-white dark:text-[#0b1a30] dark:hover:bg-slate-200"
                        >
                            {processing ? (
                                <Spinner className="mr-2 size-4" />
                            ) : submitIcon ? (
                                <span className="mr-2 inline-flex items-center">{submitIcon}</span>
                            ) : null}
                            {submitLabel}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
