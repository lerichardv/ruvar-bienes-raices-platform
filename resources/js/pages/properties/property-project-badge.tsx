import { FolderKanban } from "lucide-react";
import type { PropertyItem } from "./types";

interface PropertyProjectBadgeProps {
    property: PropertyItem;
    onClick?: () => void;
}

export function PropertyProjectBadge({ property, onClick }: PropertyProjectBadgeProps) {
    const project = property.project;
    const isArchived = Boolean(project?.is_archived);
    const deletedProjectName = !project ? property.deleted_project_name : null;

    if (project) {
        const badgeContent = (
            <>
                <FolderKanban
                    className={`size-3.5 shrink-0 ${
                        isArchived ? "text-amber-600 dark:text-amber-400" : "text-slate-400"
                    }`}
                />
                <span className="truncate">{project.name}</span>
                {isArchived && (
                    <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                        Archivado
                    </span>
                )}
            </>
        );

        if (onClick) {
            return (
                <button
                    type="button"
                    onClick={onClick}
                    title={
                        isArchived
                            ? "Proyecto archivado — clic para reasignar"
                            : "Asignar o cambiar proyecto"
                    }
                    className={`inline-flex max-w-56 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        isArchived
                            ? "border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300 hover:bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
                            : "border-slate-200 bg-slate-50 text-[#0b1a30] hover:border-[#0b1a30]/30 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    }`}
                >
                    {badgeContent}
                </button>
            );
        }

        return (
            <span
                className={`inline-flex max-w-56 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    isArchived
                        ? "border border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
            >
                {badgeContent}
            </span>
        );
    }

    if (deletedProjectName) {
        const deletedContent = (
            <>
                <FolderKanban className="size-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
                <span className="truncate line-through opacity-80">{deletedProjectName}</span>
                <span className="shrink-0 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                    Eliminado
                </span>
            </>
        );

        if (onClick) {
            return (
                <button
                    type="button"
                    onClick={onClick}
                    title="El proyecto anterior fue eliminado — clic para asignar uno nuevo"
                    className="inline-flex max-w-56 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-semibold text-rose-800 transition-colors hover:border-rose-300 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200 cursor-pointer"
                >
                    {deletedContent}
                </button>
            );
        }

        return (
            <span className="inline-flex max-w-56 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-semibold text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
                {deletedContent}
            </span>
        );
    }

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                title="Asignar o cambiar proyecto"
                className="inline-flex max-w-44 items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400 cursor-pointer"
            >
                <FolderKanban className="size-3.5 shrink-0 text-slate-400" />
                <span className="truncate">Asignar proyecto</span>
            </button>
        );
    }

    return <span className="text-xs text-slate-400">Sin proyecto</span>;
}
