import { Check, ChevronDown, Search, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HONDURAS_CITIES, normalizeSearchText } from "@/lib/search";

interface CitySelectFieldProps {
    id: string;
    value: string;
    onChange: (city: string) => void;
    placeholder?: string;
    error?: boolean;
}

interface DropdownPosition {
    left: number;
    width: number;
    top?: number;
    bottom?: number;
    maxListHeight: number;
}

const DROPDOWN_GAP = 6;
const SEARCH_HEADER_HEIGHT = 49;
const MIN_PREFERRED_HEIGHT = 260;
const VIEWPORT_PADDING = 12;

export function CitySelectField({
    id,
    value,
    onChange,
    placeholder = "Seleccionar ciudad...",
    error = false,
}: CitySelectFieldProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [filterText, setFilterText] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [position, setPosition] = useState<DropdownPosition | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerWrapperRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const filteredCities = useMemo(() => {
        const normalizedFilter = normalizeSearchText(filterText);
        if (normalizedFilter === "") {
            return HONDURAS_CITIES;
        }
        return HONDURAS_CITIES.filter((city) =>
            normalizeSearchText(city).includes(normalizedFilter),
        );
    }, [filterText]);

    const selectableItems = useMemo(() => ["", ...filteredCities], [filteredCities]);

    const updatePosition = useCallback(() => {
        const triggerEl = triggerWrapperRef.current;
        if (!triggerEl) {
            return;
        }

        const rect = triggerEl.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
        const spaceAbove = rect.top - VIEWPORT_PADDING;

        const openTop = spaceBelow < MIN_PREFERRED_HEIGHT && spaceAbove > spaceBelow;
        const availableSpace = Math.max(140, openTop ? spaceAbove : spaceBelow);
        const maxListHeight = Math.min(
            220,
            Math.max(100, availableSpace - SEARCH_HEADER_HEIGHT - DROPDOWN_GAP),
        );

        setPosition({
            left: rect.left,
            width: rect.width,
            top: openTop ? undefined : rect.bottom + DROPDOWN_GAP,
            bottom: openTop ? window.innerHeight - rect.top + DROPDOWN_GAP : undefined,
            maxListHeight,
        });
    }, []);

    useLayoutEffect(() => {
        if (!isOpen) {
            setPosition(null);
            return;
        }

        updatePosition();
        const handleReposition = () => updatePosition();
        window.addEventListener("scroll", handleReposition, true);
        window.addEventListener("resize", handleReposition);

        return () => {
            window.removeEventListener("scroll", handleReposition, true);
            window.removeEventListener("resize", handleReposition);
        };
    }, [isOpen, updatePosition]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as Node;
            const clickedInsideTrigger = containerRef.current?.contains(target) ?? false;
            const clickedInsideDropdown = dropdownRef.current?.contains(target) ?? false;

            if (!clickedInsideTrigger && !clickedInsideDropdown) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            setFilterText("");
            setHighlightedIndex(0);
            requestAnimationFrame(() => {
                searchInputRef.current?.focus();
            });
        }
    }, [isOpen]);

    useEffect(() => {
        setHighlightedIndex(0);
    }, [filterText]);

    const selectCity = (city: string) => {
        onChange(city);
        setIsOpen(false);
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (!isOpen) {
            if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setIsOpen(true);
            }
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setHighlightedIndex((prev) => Math.min(prev + 1, selectableItems.length - 1));
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            setHighlightedIndex((prev) => Math.max(prev - 1, 0));
            return;
        }

        if (event.key === "Enter") {
            event.preventDefault();
            const item = selectableItems[highlightedIndex];
            if (item !== undefined) {
                selectCity(item);
            }
        }
    };

    const hasSelection = value.trim() !== "";

    return (
        <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
            <div ref={triggerWrapperRef} className="relative flex items-center">
                <button
                    id={id}
                    type="button"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-haspopup="listbox"
                    aria-invalid={error}
                    onClick={() => setIsOpen((prev) => !prev)}
                    className={`flex h-9 w-full cursor-pointer items-center justify-between rounded-xl border bg-white px-3 text-left text-xs transition-colors focus:outline-none dark:bg-slate-800 ${
                        error
                            ? "border-destructive ring-[3px] ring-destructive/20 dark:ring-destructive/40"
                            : "border-slate-200 focus:border-slate-400 dark:border-slate-700"
                    } ${
                        hasSelection
                            ? "pr-14 text-slate-900 dark:text-slate-100"
                            : "pr-8 text-slate-400 dark:text-slate-400"
                    }`}
                >
                    <span className="truncate">{hasSelection ? value : placeholder}</span>
                </button>

                {hasSelection && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange("");
                        }}
                        aria-label="Limpiar ciudad"
                        className="absolute right-7 z-10 flex size-5 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
                    >
                        <X className="size-3.5" />
                    </button>
                )}

                <ChevronDown
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-2.5 size-3.5 text-slate-400 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </div>

            {isOpen &&
                position &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        ref={dropdownRef}
                        onKeyDown={handleKeyDown}
                        style={{
                            position: "fixed",
                            left: `${position.left}px`,
                            width: `${position.width}px`,
                            top: position.top !== undefined ? `${position.top}px` : undefined,
                            bottom:
                                position.bottom !== undefined ? `${position.bottom}px` : undefined,
                        }}
                        className="pointer-events-auto z-[9999] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#0d1627]"
                    >
                        <div className="border-b border-slate-100 bg-slate-50/80 p-2 dark:border-white/10 dark:bg-slate-900/60">
                            <div className="relative flex items-center">
                                <Search
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-2.5 size-3.5 text-slate-400"
                                />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={filterText}
                                    onChange={(e) => setFilterText(e.target.value)}
                                    placeholder="Buscar ciudad..."
                                    aria-label="Filtrar ciudades de Honduras"
                                    className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                                />
                                {filterText !== "" && (
                                    <button
                                        type="button"
                                        onClick={() => setFilterText("")}
                                        aria-label="Limpiar filtro de ciudad"
                                        className="absolute right-1.5 flex size-5 cursor-pointer items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                    >
                                        <X className="size-3" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <ul
                            role="listbox"
                            aria-label="Ciudades de Honduras"
                            style={{ maxHeight: `${position.maxListHeight}px` }}
                            className="overflow-y-auto py-1 text-xs"
                        >
                            <li
                                role="option"
                                aria-selected={!hasSelection}
                                onClick={() => selectCity("")}
                                onMouseEnter={() => setHighlightedIndex(0)}
                                className={`flex cursor-pointer items-center justify-between px-3 py-2 transition-colors ${
                                    highlightedIndex === 0
                                        ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60"
                                }`}
                            >
                                <span>Sin especificar</span>
                                {!hasSelection && <Check className="size-3.5 text-sky-600 dark:text-sky-400" />}
                            </li>

                            {filteredCities.length === 0 ? (
                                <li className="px-3 py-4 text-center text-xs text-slate-400">
                                    No se encontraron ciudades
                                </li>
                            ) : (
                                filteredCities.map((city, idx) => {
                                    const optionIndex = idx + 1;
                                    const isSelected =
                                        normalizeSearchText(value) === normalizeSearchText(city);
                                    const isHighlighted = highlightedIndex === optionIndex;

                                    return (
                                        <li
                                            key={city}
                                            role="option"
                                            aria-selected={isSelected}
                                            onClick={() => selectCity(city)}
                                            onMouseEnter={() => setHighlightedIndex(optionIndex)}
                                            className={`flex cursor-pointer items-center justify-between px-3 py-2 transition-colors ${
                                                isHighlighted
                                                    ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                                                    : isSelected
                                                      ? "font-semibold text-sky-700 dark:text-sky-300"
                                                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"
                                            }`}
                                        >
                                            <span>{city}</span>
                                            {isSelected && (
                                                <Check className="size-3.5 text-sky-600 dark:text-sky-400" />
                                            )}
                                        </li>
                                    );
                                })
                            )}
                        </ul>
                    </div>,
                    document.body,
                )}
        </div>
    );
}
