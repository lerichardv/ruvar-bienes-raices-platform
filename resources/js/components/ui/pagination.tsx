import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import * as React from "react";
import { type Button, buttonVariants } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
    return (
        <nav
            role="navigation"
            aria-label="pagination"
            data-slot="pagination"
            className={cn("mx-auto flex w-full justify-center", className)}
            {...props}
        />
    );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
    return (
        <ul
            data-slot="pagination-content"
            className={cn("flex flex-row items-center gap-1", className)}
            {...props}
        />
    );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
    return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
    isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
    React.ComponentProps<"button">;

function PaginationLink({
    className,
    isActive,
    size = "icon",
    type = "button",
    ...props
}: PaginationLinkProps) {
    return (
        <button
            type={type}
            aria-current={isActive ? "page" : undefined}
            data-slot="pagination-link"
            data-active={isActive}
            className={cn(
                buttonVariants({
                    variant: isActive ? "default" : "ghost",
                    size,
                }),
                isActive &&
                    "bg-[#0b1a30] text-white hover:bg-[#15233c] hover:text-white dark:bg-blue-600 dark:hover:bg-blue-700",
                "cursor-pointer",
                className,
            )}
            {...props}
        />
    );
}

function PaginationPrevious({
    className,
    label = "Anterior",
    ...props
}: React.ComponentProps<typeof PaginationLink> & { label?: string }) {
    return (
        <PaginationLink
            aria-label="Ir a la página anterior"
            size="default"
            className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
            {...props}
        >
            <ChevronLeftIcon className="size-4" />
            <span className="hidden sm:inline">{label}</span>
        </PaginationLink>
    );
}

function PaginationNext({
    className,
    label = "Siguiente",
    ...props
}: React.ComponentProps<typeof PaginationLink> & { label?: string }) {
    return (
        <PaginationLink
            aria-label="Ir a la página siguiente"
            size="default"
            className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
            {...props}
        >
            <span className="hidden sm:inline">{label}</span>
            <ChevronRightIcon className="size-4" />
        </PaginationLink>
    );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            aria-hidden
            data-slot="pagination-ellipsis"
            className={cn("flex size-9 items-center justify-center", className)}
            {...props}
        >
            <MoreHorizontalIcon className="size-4" />
            <span className="sr-only">Más páginas</span>
        </span>
    );
}

export const DEFAULT_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;

export interface TablePaginationProps {
    currentPage: number;
    totalItems: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
    perPageOptions?: readonly number[];
    itemLabel?: string;
    className?: string;
}

function buildPageSequence(currentPage: number, totalPages: number): (number | "ellipsis")[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages: (number | "ellipsis")[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
        pages.push("ellipsis");
    }

    for (let page = start; page <= end; page++) {
        pages.push(page);
    }

    if (end < totalPages - 1) {
        pages.push("ellipsis");
    }

    pages.push(totalPages);

    return pages;
}

function TablePagination({
    currentPage,
    totalItems,
    perPage,
    onPageChange,
    onPerPageChange,
    perPageOptions = DEFAULT_PER_PAGE_OPTIONS,
    itemLabel = "registros",
    className,
}: TablePaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const rangeStart = totalItems === 0 ? 0 : (safePage - 1) * perPage + 1;
    const rangeEnd = Math.min(safePage * perPage, totalItems);
    const pageSequence = buildPageSequence(safePage, totalPages);

    return (
        <div
            data-slot="table-pagination"
            className={cn(
                "flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-white/10 dark:bg-slate-900/30",
                className,
            )}
        >
            {/* Left: Range summary & Per-page selector */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">
                    {totalItems === 0 ? (
                        `Mostrando 0 ${itemLabel}`
                    ) : (
                        <>
                            Mostrando{" "}
                            <strong className="font-bold text-slate-800 dark:text-slate-200">
                                {rangeStart}–{rangeEnd}
                            </strong>{" "}
                            de{" "}
                            <strong className="font-bold text-slate-800 dark:text-slate-200">
                                {totalItems}
                            </strong>{" "}
                            {itemLabel}
                        </>
                    )}
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Por página:
                    </span>
                    <Select
                        value={String(perPage)}
                        onValueChange={(value) => {
                            const nextPerPage = Number(value);
                            if (!Number.isNaN(nextPerPage) && nextPerPage > 0) {
                                onPerPageChange(nextPerPage);
                            }
                        }}
                    >
                        <SelectTrigger
                            size="sm"
                            aria-label="Elementos por página"
                            className="h-8 w-[76px] rounded-lg border-slate-200 bg-white text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                            align="start"
                            className="min-w-[76px] rounded-xl border-slate-200 bg-white dark:border-white/10 dark:bg-[#0d1627]"
                        >
                            {perPageOptions.map((option) => (
                                <SelectItem
                                    key={option}
                                    value={String(option)}
                                    className="text-xs font-semibold tabular-nums"
                                >
                                    {option}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Right: Page controls */}
            <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            disabled={safePage <= 1}
                            onClick={() => onPageChange(safePage - 1)}
                            className="h-8 rounded-lg text-xs font-semibold text-slate-600 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300"
                        />
                    </PaginationItem>

                    {pageSequence.map((entry, idx) =>
                        entry === "ellipsis" ? (
                            <PaginationItem key={`ellipsis-${idx}`}>
                                <PaginationEllipsis className="size-8 text-slate-400" />
                            </PaginationItem>
                        ) : (
                            <PaginationItem key={entry}>
                                <PaginationLink
                                    isActive={entry === safePage}
                                    onClick={() => onPageChange(entry)}
                                    className="size-8 rounded-lg text-xs font-bold tabular-nums"
                                >
                                    {entry}
                                </PaginationLink>
                            </PaginationItem>
                        ),
                    )}

                    <PaginationItem>
                        <PaginationNext
                            disabled={safePage >= totalPages}
                            onClick={() => onPageChange(safePage + 1)}
                            className="h-8 rounded-lg text-xs font-semibold text-slate-600 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300"
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    );
}

export {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    TablePagination,
};
