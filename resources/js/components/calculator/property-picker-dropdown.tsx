import { Building2, Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatCurrencyAmount } from "@/lib/mortgage";
import type { PropertyCurrency } from "@/types/real-estate";

export interface CalculatorPropertyOption {
    id: number;
    name: string;
    slug: string;
    currency: PropertyCurrency;
    currency_symbol: string;
    price: number;
    effective_price: number;
    has_deal: boolean;
    location: string | null;
    project_name: string | null;
    cover_image_url: string | null;
}

interface PropertyPickerDropdownProps {
    properties: CalculatorPropertyOption[];
    selectedId: number | null;
    onSelect: (property: CalculatorPropertyOption | null) => void;
}

interface PanelCoords {
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    openUpward: boolean;
}

export function PropertyPickerDropdown({
    properties,
    selectedId,
    onSelect,
}: PropertyPickerDropdownProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [coords, setCoords] = useState<PanelCoords | null>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedProperty = useMemo(
        () => properties.find((item) => item.id === selectedId) ?? null,
        [properties, selectedId],
    );

    const filteredProperties = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            return properties;
        }

        return properties.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                (item.location?.toLowerCase().includes(q) ?? false) ||
                (item.project_name?.toLowerCase().includes(q) ?? false),
        );
    }, [properties, query]);

    const updatePosition = useCallback(() => {
        const trigger = triggerRef.current;
        if (!trigger) {
            return;
        }

        const rect = trigger.getBoundingClientRect();
        const gap = 8;
        const viewportPadding = 12;
        const spaceBelow = window.innerHeight - rect.bottom - gap - viewportPadding;
        const spaceAbove = rect.top - gap - viewportPadding;
        const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;
        const availableSpace = openUpward ? spaceAbove : spaceBelow;
        const maxHeight = Math.max(180, Math.min(360, availableSpace));

        setCoords({
            top: openUpward ? rect.top - gap : rect.bottom + gap,
            left: rect.left,
            width: rect.width,
            maxHeight,
            openUpward,
        });
    }, []);

    useLayoutEffect(() => {
        if (!open) {
            return;
        }

        updatePosition();
    }, [open, updatePosition]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = window.setTimeout(() => {
            searchInputRef.current?.focus();
        }, 40);

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target;
            if (!(target instanceof Node)) {
                return;
            }

            if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
                return;
            }

            setOpen(false);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        const handleReposition = () => {
            updatePosition();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("resize", handleReposition);
        window.addEventListener("scroll", handleReposition, true);

        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("resize", handleReposition);
            window.removeEventListener("scroll", handleReposition, true);
        };
    }, [open, updatePosition]);

    const dropdownPanel =
        open && coords && typeof document !== "undefined"
            ? createPortal(
                  <div
                      ref={panelRef}
                      role="listbox"
                      aria-label="Propiedades en venta"
                      style={{
                          colorScheme: "only dark",
                          position: "fixed",
                          top: coords.top,
                          left: coords.left,
                          width: coords.width,
                          transform: coords.openUpward ? "translateY(-100%)" : undefined,
                      }}
                      className="ruvar-public-site dark z-[60] overflow-hidden rounded-sm border border-white/15 bg-[#091224] text-slate-100 shadow-2xl shadow-black/85 backdrop-blur-xl"
                  >
                      <div className="border-b border-white/10 p-2.5">
                          <div className="relative">
                              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                              <input
                                  ref={searchInputRef}
                                  type="search"
                                  value={query}
                                  onChange={(e) => setQuery(e.target.value)}
                                  placeholder="Buscar por nombre, proyecto o zona..."
                                  className="h-9 w-full rounded-xs border border-white/10 bg-[#060b16] pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-hidden"
                              />
                          </div>
                      </div>

                      <div
                          style={{ maxHeight: Math.max(120, coords.maxHeight - 58) }}
                          className="overflow-y-auto p-1.5"
                      >
                          {filteredProperties.length === 0 ? (
                              <div className="px-4 py-8 text-center text-xs text-slate-400">
                                  No se encontraron propiedades con ese criterio.
                              </div>
                          ) : (
                              filteredProperties.map((property) => {
                                  const isSelected = property.id === selectedId;

                                  return (
                                      <button
                                          key={property.id}
                                          type="button"
                                          role="option"
                                          aria-selected={isSelected}
                                          onClick={() => {
                                              onSelect(property);
                                              setOpen(false);
                                              setQuery("");
                                          }}
                                          className={`flex w-full cursor-pointer items-center gap-3 rounded-xs px-2.5 py-2.5 text-left transition-colors ${
                                              isSelected
                                                  ? "bg-sky-400/15 text-white"
                                                  : "text-slate-200 hover:bg-white/5"
                                          }`}
                                      >
                                          <div className="size-11 shrink-0 overflow-hidden rounded-xs border border-white/10 bg-[#060b16]">
                                              {property.cover_image_url ? (
                                                  <img
                                                      src={property.cover_image_url}
                                                      alt={property.name}
                                                      className="size-full object-cover"
                                                  />
                                              ) : (
                                                  <div className="flex size-full items-center justify-center text-slate-600">
                                                      <Building2 className="size-4" />
                                                  </div>
                                              )}
                                          </div>

                                          <div className="min-w-0 flex-1">
                                              <div className="flex items-center gap-2">
                                                  <span className="truncate text-xs font-bold text-white">
                                                      {property.name}
                                                  </span>
                                                  {property.has_deal && (
                                                      <span className="shrink-0 rounded-xs bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
                                                          Oferta
                                                      </span>
                                                  )}
                                              </div>
                                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[11px] text-slate-400">
                                                  <span className="font-bold tabular-nums text-sky-300">
                                                      {formatCurrencyAmount(
                                                          property.effective_price,
                                                          property.currency,
                                                      )}
                                                  </span>
                                                  {property.project_name && (
                                                      <span className="truncate text-slate-500">
                                                          {property.project_name}
                                                      </span>
                                                  )}
                                                  {property.location && (
                                                      <span className="truncate">
                                                          {property.location}
                                                      </span>
                                                  )}
                                              </div>
                                          </div>

                                          {isSelected && (
                                              <Check className="size-4 shrink-0 text-sky-300" />
                                          )}
                                      </button>
                                  );
                              })
                          )}
                      </div>
                  </div>,
                  document.body,
              )
            : null;

    return (
        <div className="relative">
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-sm border bg-[#060b16] p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    open
                        ? "border-sky-400/70 ring-1 ring-sky-400/30"
                        : "border-white/15 hover:border-white/30"
                }`}
            >
                {selectedProperty ? (
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="size-12 shrink-0 overflow-hidden rounded-xs border border-white/10 bg-[#0b1528]">
                            {selectedProperty.cover_image_url ? (
                                <img
                                    src={selectedProperty.cover_image_url}
                                    alt={selectedProperty.name}
                                    className="size-full object-cover"
                                />
                            ) : (
                                <div className="flex size-full items-center justify-center text-slate-500">
                                    <Building2 className="size-5" />
                                </div>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="truncate text-sm font-bold text-white">
                                    {selectedProperty.name}
                                </span>
                                {selectedProperty.has_deal && (
                                    <span className="rounded-xs bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                                        Oferta
                                    </span>
                                )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                                <span className="font-bold tabular-nums text-sky-300">
                                    {formatCurrencyAmount(
                                        selectedProperty.effective_price,
                                        selectedProperty.currency,
                                    )}
                                </span>
                                {selectedProperty.location && (
                                    <span className="inline-flex items-center gap-1 truncate">
                                        <MapPin className="size-3 shrink-0 text-slate-500" />
                                        <span className="truncate">
                                            {selectedProperty.location}
                                        </span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 py-1 text-slate-400">
                        <Building2 className="size-5 shrink-0 text-sky-400/80" />
                        <span className="text-sm">
                            {properties.length > 0
                                ? "Selecciona una propiedad en venta de RUVAR..."
                                : "No hay propiedades en venta disponibles"}
                        </span>
                    </div>
                )}

                <div className="flex shrink-0 items-center gap-1.5">
                    {selectedProperty && (
                        <span
                            role="button"
                            tabIndex={0}
                            aria-label="Limpiar propiedad seleccionada"
                            onClick={(event) => {
                                event.stopPropagation();
                                onSelect(null);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    onSelect(null);
                                }
                            }}
                            className="flex size-7 items-center justify-center rounded-xs text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <X className="size-3.5" />
                        </span>
                    )}
                    <ChevronDown
                        className={`size-4 text-slate-400 transition-transform duration-150 ${
                            open ? "rotate-180 text-sky-300" : ""
                        }`}
                    />
                </div>
            </button>

            {dropdownPanel}
        </div>
    );
}
