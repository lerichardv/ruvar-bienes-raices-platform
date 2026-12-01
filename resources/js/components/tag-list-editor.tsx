import { Plus, X } from "lucide-react";
import React, { useState } from "react";
import { LucideIconByName, LucideIconPicker } from "@/components/lucide-icon-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface TagItem {
    label: string;
    icon: string | null;
}

export interface TagListEditorProps {
    items: TagItem[];
    onChange: (items: TagItem[]) => void;
    context: "amenity" | "rule";
    placeholder: string;
    suggestions: TagItem[];
    addButtonLabel: string;
    emptyMessage: string;
    error?: string;
}

export function TagListEditor({
    items,
    onChange,
    context,
    placeholder,
    suggestions,
    addButtonLabel,
    emptyMessage,
    error,
}: TagListEditorProps) {
    const [draftLabel, setDraftLabel] = useState("");
    const [draftIcon, setDraftIcon] = useState<string | null>(null);

    const handleAdd = () => {
        const trimmed = draftLabel.trim();

        if (!trimmed) {
            return;
        }

        const alreadyExists = items.some(
            (item) => item.label.toLowerCase() === trimmed.toLowerCase(),
        );

        if (alreadyExists) {
            setDraftLabel("");
            return;
        }

        onChange([...items, { label: trimmed, icon: draftIcon }]);
        setDraftLabel("");
        setDraftIcon(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
        }
    };

    const handleAddSuggestion = (suggestion: TagItem) => {
        const exists = items.some(
            (item) => item.label.toLowerCase() === suggestion.label.toLowerCase(),
        );

        if (!exists) {
            onChange([...items, suggestion]);
        }
    };

    const handleUpdateIcon = (index: number, iconName: string | null) => {
        onChange(items.map((item, idx) => (idx === index ? { ...item, icon: iconName } : item)));
    };

    const handleRemove = (index: number) => {
        onChange(items.filter((_, idx) => idx !== index));
    };

    const unusedSuggestions = suggestions.filter(
        (suggestion) =>
            !items.some((item) => item.label.toLowerCase() === suggestion.label.toLowerCase()),
    );

    return (
        <div className="space-y-3">
            {/* Add input row with optional Lucide icon picker */}
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <LucideIconPicker value={draftIcon} onChange={setDraftIcon} context={context} />

                <Input
                    type="text"
                    value={draftLabel}
                    onChange={(e) => setDraftLabel(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="flex-1 rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                />

                <Button
                    type="button"
                    variant="outline"
                    onClick={handleAdd}
                    disabled={!draftLabel.trim()}
                    className="rounded-xl border-slate-200 px-3.5 text-xs font-bold text-[#0b1a30] hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 cursor-pointer"
                >
                    <Plus className="mr-1 size-3.5" />
                    {addButtonLabel}
                </Button>
            </div>

            {/* Quick suggestions */}
            {unusedSuggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                        Sugerencias:
                    </span>
                    {unusedSuggestions.map((suggestion) => (
                        <button
                            key={suggestion.label}
                            type="button"
                            onClick={() => handleAddSuggestion(suggestion)}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                        >
                            <LucideIconByName
                                name={suggestion.icon}
                                className="size-3 text-slate-400"
                            />
                            <span>+ {suggestion.label}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Selected items */}
            {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-2.5 text-xs text-slate-400 dark:border-white/10 dark:bg-slate-900/30">
                    {emptyMessage}
                </p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {items.map((item, index) => (
                        <div
                            key={`${item.label}-${index}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-1 pl-1.5 pr-2 text-xs font-medium text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-100"
                        >
                            <LucideIconPicker
                                value={item.icon}
                                onChange={(iconName) => handleUpdateIcon(index, iconName)}
                                context={context}
                                compact
                            />
                            <span className="px-1">{item.label}</span>
                            <button
                                type="button"
                                onClick={() => handleRemove(index)}
                                title="Eliminar elemento"
                                className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                            >
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {error && (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}
        </div>
    );
}
