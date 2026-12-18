import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HONDURAS_CITIES, normalizeSearchText } from "@/lib/search";

interface CityComboboxProps {
    id: string;
    value: string;
    onChange: (city: string) => void;
    compact?: boolean;
}

interface DropdownPosition {
    left: number;
    width: number;
    top?: number;
    bottom?: number;
    maxListHeight: number;
    placement: "bottom" | "top";
}

const DROPDOWN_GAP = 6;
const SEARCH_HEADER_HEIGHT = 49;
const MIN_PREFERRED_HEIGHT = 280;
const VIEWPORT_PADDING = 12;

export function CityCombobox({ id, value, onChange, compact = false }: CityComboboxProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [filterText, setFilterText] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [position, setPosition] = useState<DropdownPosition | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerWrapperRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const cityOptions = useMemo(() => {
        const trimmedValue = value.trim();
        if (
            trimmedValue !== "" &&
            !HONDURAS_CITIES.some(
                (city) => normalizeSearchText(city) === normalizeSearchText(trimmedValue),
            )
        ) {
            return [trimmedValue, ...HONDURAS_CITIES];
        }
        return [...HONDURAS_CITIES];
    }, [value]);

    const filteredCities = useMemo(() => {
        const normalizedFilter = normalizeSearchText(filterText);
        if (normalizedFilter === "") {
            return cityOptions;
        }
        return cityOptions.filter((city) =>
            normalizeSearchText(city).includes(normalizedFilter),
        );
    }, [cityOptions, filterText]);

    // All selectable items: ["" (Todas las ciudades), ...filteredCities]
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
        const maxListHeight = Math.min(240, Math.max(100, availableSpace - SEARCH_HEADER_HEIGHT - DROPDOWN_GAP));

        setPosition({
            left: rect.left,
            width: rect.width,
            placement: openTop ? "top" : "bottom",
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
                <MapPin
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 z-10 size-3.5 text-sky-400/80"
                />
                <button
                    id={id}
                    type="button"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-haspopup="listbox"
                    aria-controls={`${id}-listbox`}
                    onClick={() => setIsOpen((prev) => !prev)}
                    className={`flex w-full cursor-pointer items-center justify-between border border-white/15 bg-[#060b16]/90 pl-9 text-left transition-colors focus:border-sky-400/70 focus:outline-hidden ${
                        hasSelection ? "pr-14 text-white" : "pr-8 text-slate-300"
                    } ${compact ? "h-10 text-xs sm:text-sm" : "h-12 text-sm"}`}
                >
                    <span className="truncate">
                        {hasSelection ? value : "Todas las ciudades"}
                    </span>
                </button>

                {hasSelection && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange("");
                        }}
                        aria-label="Limpiar ciudad"
                        className="absolute right-7 z-10 flex size-6 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:text-white"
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
                        className="z-[9999] overflow-hidden border border-white/15 bg-[#091224] shadow-2xl shadow-black/80"
                    >
                        {/* Search Filter Inside Dropdown */}
                        <div className="border-b border-white/10 bg-[#060b16]/80 p-2">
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
                                    className="h-8 w-full border border-white/10 bg-[#091224] pl-8 pr-7 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-hidden"
                                />
                                {filterText !== "" && (
                                    <button
                                        type="button"
                                        onClick={() => setFilterText("")}
                                        aria-label="Limpiar filtro de ciudad"
                                        className="absolute right-1.5 flex size-5 cursor-pointer items-center justify-center text-slate-400 hover:text-white"
                                    >
                                        <X className="size-3" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Options List */}
                        <ul
                            id={`${id}-listbox`}
                            role="listbox"
                            aria-label="Ciudades de Honduras"
                            style={{ maxHeight: `${position.maxListHeight}px` }}
                            className="overflow-y-auto py-1 text-xs sm:text-sm"
                        >
                            <li
                                role="option"
                                aria-selected={!hasSelection}
                                onClick={() => selectCity("")}
                                onMouseEnter={() => setHighlightedIndex(0)}
                                className={`flex cursor-pointer items-center justify-between px-3 py-2 transition-colors ${
                                    highlightedIndex === 0
                                        ? "bg-sky-400/15 text-white"
                                        : "text-slate-300 hover:bg-white/5"
                                }`}
                            >
                                <span>Todas las ciudades</span>
                                {!hasSelection && <Check className="size-3.5 text-sky-400" />}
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
                                                    ? "bg-sky-400/15 text-white"
                                                    : isSelected
                                                      ? "text-sky-300"
                                                      : "text-slate-200 hover:bg-white/5"
                                            }`}
                                        >
                                            <span>{city}</span>
                                            {isSelected && (
                                                <Check className="size-3.5 text-sky-400" />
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
