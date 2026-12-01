import { ChevronDown, type LucideIcon, Sparkles, X } from "lucide-react";
import { DynamicIcon, dynamicIconImports } from "lucide-react/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";

type LucideIconsMap = Record<string, LucideIcon>;

interface IconCategoryRule {
    id: string;
    label: string;
    pattern: RegExp;
}

const ICON_CATEGORY_RULES: IconCategoryRule[] = [
    {
        id: "real-estate",
        label: "Inmobiliaria y Hogar",
        pattern:
            /^(Home|House|Building|Hotel|Door|Bed|Bath|Sofa|Lamp|Fan|AirVent|Thermometer|Armchair|Blinds|Heater|Refrigerator|Microwave|Oven|WashingMachine|Shower|Toilet|Fence|Warehouse|Store|Landmark|Castle|Factory|School|Hospital|Church|Tent|Caravan|Brick|Hammer|Wrench|Drill|Plug|Lightbulb|Table|RockingChair|Vault|Sink|BedDouble|BedSingle|Bath|CookingPot|Trash)/i,
    },
    {
        id: "security",
        label: "Seguridad y Normas",
        pattern:
            /^(Shield|Lock|Unlock|Key|Ban|Alert|Siren|Camera|Cctv|Eye|Fingerprint|Badge|Cigarette|Volume|Bell|Octagon|TriangleAlert|CircleAlert|CircleX|CircleCheck|Check|X$|Skull|Biohazard|Radiation|Gavel|Scale|Scroll|UserCheck|UserX|ShieldAlert|ShieldCheck)/i,
    },
    {
        id: "nature",
        label: "Naturaleza y Exteriores",
        pattern:
            /^(Sun|Moon|Cloud|Rain|Snow|Wind|Waves|Tree|Trees|Leaf|Flower|Sprout|Mountain|Flame|Droplet|Umbrella|Compass|Globe|Anchor|Fish|Bird|Paw|Dog|Cat|Bug|Rabbit|Squirrel|Turtle|Worm|Egg|Feather|Shell|Clover|Sunrise|Sunset|Tornado|Rainbow|Sparkle|Sparkles|Star|Earth)/i,
    },
    {
        id: "amenities",
        label: "Servicios y Comodidades",
        pattern:
            /^(Wifi|Tv|Zap|Battery|Dumbbell|Shopping|CreditCard|Receipt|Wallet|Dollar|Coins|Banknote|Gift|Heart|Trophy|Medal|Ticket|Gamepad|Music|Headphones|Radio|Popcorn|Clapperboard|Sparkles|Shirt|Luggage|Briefcase|ConciergeBell)/i,
    },
    {
        id: "transport",
        label: "Transporte y Ubicación",
        pattern:
            /^(Car|Bus|Bike|Plane|Train|Truck|Ship|Sailboat|Rocket|Ambulance|Fuel|Gauge|Navigation|Route|Map|MapPin|Signpost|TrafficCone|Parking|Tractor|TramFront|CableCar|Compass)/i,
    },
    {
        id: "food",
        label: "Cocina y Alimentos",
        pattern:
            /^(Utensils|Coffee|Wine|Beer|Pizza|Apple|Cake|Candy|Carrot|Cheese|Cherry|Citrus|Cookie|Croissant|CupSoda|GlassWater|Grape|Ham|IceCream|Lemon|Martini|Milk|Nut|Salad|Sandwich|Soup|Wheat|ChefHat|Microwave|Refrigerator|CookingPot)/i,
    },
    {
        id: "time-docs",
        label: "Tiempo y Documentos",
        pattern:
            /^(Calendar|Clock|Timer|Hourglass|Watch|Alarm|File|Folder|Clipboard|Book|Bookmark|Newspaper|Tag|Tags|Flag|Pin|Archive|Notebook|Paperclip|Signature|Stamp|List|CheckSquare|SquareCheck)/i,
    },
    {
        id: "people",
        label: "Personas y Comunicación",
        pattern:
            /^(User|Users|Baby|Smile|Frown|Meh|Laugh|Angry|Annoyed|Hand|Thumbs|Message|Mail|Phone|Share|Send|Megaphone|Mic|Contact|Handshake|HeartHandshake|Accessibility|PersonStanding|Footprints|Ear|Brain)/i,
    },
    {
        id: "tech",
        label: "Tecnología y Multimedia",
        pattern:
            /^(Laptop|Monitor|Smartphone|Tablet|Server|Database|Cpu|Code|Terminal|HardDrive|Memory|Router|Bluetooth|Cast|Usb|Keyboard|Mouse|Printer|QrCode|Scan|Barcode|Webhook|Bot|Binary|Braces|CircuitBoard|Signal|Satellite|Radar|RadioTower|Disc|Video|Play|Pause|Speaker|Aperture|Webcam)/i,
    },
    {
        id: "design-business",
        label: "Diseño, Comercio y Herramientas",
        pattern:
            /^(Pen|Pencil|Brush|Palette|Ruler|Scissors|Sliders|Settings|Cog|Chart|Trending|PieChart|BarChart|Activity|Layers|Box|Package|Calculator|Percent|Currency|Euro|Pound|Award|Crown|Gem|Shapes|Crop|Eraser|Highlighter|Pipette|DraftingCompass|Axe|Shovel|Anvil|Paint)/i,
    },
    {
        id: "ui-text",
        label: "Interfaz y Texto",
        pattern:
            /^(Align|AArrow|ALarge|Text|Type|Heading|Bold|Italic|Underline|Strikethrough|Quote|WrapText|Indent|Outdent|AppWindow|Panel|Sidebar|Columns|Rows|Layout|Grid|Split|Dock|Menu|More|Ellipsis|Grip|Toggle|Switch)/i,
    },
    {
        id: "arrows-symbols",
        label: "Flechas y Símbolos",
        pattern:
            /^(Arrow|Chevron|Corner|Move|Chevrons|Plus|Minus|Equal|Divide|Circle|Square|Triangle|Hexagon|Pentagon|Diamond|Hash|AtSign|Infinity|Search|Zoom|Filter|Maximize|Minimize|Expand|Shrink|Refresh|Rotate|Repeat|Shuffle|Undo|Redo|Skip|Power|Ampersand)/i,
    },
];

let cachedLucideIcons: LucideIconsMap | null = null;
let loadingIconsPromise: Promise<LucideIconsMap> | null = null;

async function loadAllLucideIcons(): Promise<LucideIconsMap> {
    if (cachedLucideIcons) {
        return cachedLucideIcons;
    }

    if (!loadingIconsPromise) {
        loadingIconsPromise = import("lucide-react").then((mod) => {
            const loaded = (mod.icons ?? {}) as unknown as LucideIconsMap;
            cachedLucideIcons = loaded;
            return loaded;
        });
    }

    return loadingIconsPromise;
}

function toLucideKebab(name: string): string {
    return name
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
        .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
        .replace(/([0-9])([a-zA-Z])/g, "$1-$2")
        .toLowerCase();
}

function formatReadableName(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([0-9])([A-Za-z])/g, "$1 $2");
}

function resolveCategoryId(iconName: string): string {
    for (const rule of ICON_CATEGORY_RULES) {
        if (rule.pattern.test(iconName)) {
            return rule.id;
        }
    }

    return "other";
}

interface CategorizedIconGroup {
    id: string;
    label: string;
    icons: { name: string; readable: string; Component: LucideIcon }[];
}

export function PropertyIcon({
    name,
    className = "size-3.5",
}: {
    name?: string | null;
    className?: string;
}) {
    if (!name) {
        return null;
    }

    if (cachedLucideIcons && cachedLucideIcons[name]) {
        const SyncIcon = cachedLucideIcons[name];
        return <SyncIcon className={className} />;
    }

    const kebabName = toLucideKebab(name);

    if (!(kebabName in dynamicIconImports)) {
        return null;
    }

    return (
        <DynamicIcon name={kebabName as keyof typeof dynamicIconImports} className={className} />
    );
}

interface PropertyIconPickerProps {
    value: string | null;
    onChange: (iconName: string | null) => void;
    context: "amenity" | "rule";
    compact?: boolean;
}

export function PropertyIconPicker({
    value,
    onChange,
    context,
    compact = false,
}: PropertyIconPickerProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [hoveredIconName, setHoveredIconName] = useState<string | null>(null);
    const [iconsMap, setIconsMap] = useState<LucideIconsMap | null>(cachedLucideIcons);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!open || iconsMap) {
            return;
        }

        let cancelled = false;
        setIsLoading(true);

        loadAllLucideIcons()
            .then((loaded) => {
                if (!cancelled) {
                    setIconsMap(loaded);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [open, iconsMap]);

    const categorizedGroups = useMemo<CategorizedIconGroup[]>(() => {
        if (!iconsMap) {
            return [];
        }

        const buckets = new Map<string, CategorizedIconGroup>();
        for (const rule of ICON_CATEGORY_RULES) {
            buckets.set(rule.id, { id: rule.id, label: rule.label, icons: [] });
        }
        buckets.set("other", { id: "other", label: "Salud y Otros", icons: [] });

        const entries = Object.entries(iconsMap).sort(([a], [b]) => a.localeCompare(b));

        for (const [iconName, Component] of entries) {
            const categoryId = resolveCategoryId(iconName);
            const bucket = buckets.get(categoryId) ?? buckets.get("other");
            if (bucket) {
                bucket.icons.push({
                    name: iconName,
                    readable: formatReadableName(iconName),
                    Component,
                });
            }
        }

        return Array.from(buckets.values()).filter((group) => group.icons.length > 0);
    }, [iconsMap]);

    const totalIconsCount = useMemo(
        () => categorizedGroups.reduce((sum, group) => sum + group.icons.length, 0),
        [categorizedGroups],
    );

    const visibleGroups = useMemo(() => {
        const query = search.trim().toLowerCase();

        return categorizedGroups
            .filter((group) => activeCategory === "all" || group.id === activeCategory)
            .map((group) => ({
                ...group,
                icons:
                    query === ""
                        ? group.icons
                        : group.icons.filter(
                              (item) =>
                                  item.name.toLowerCase().includes(query) ||
                                  item.readable.toLowerCase().includes(query),
                          ),
            }))
            .filter((group) => group.icons.length > 0);
    }, [categorizedGroups, activeCategory, search]);

    const defaultCategoryHint = context === "rule" ? "Seguridad y Normas" : "Inmobiliaria y Hogar";

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    title={
                        value
                            ? `Ícono: ${formatReadableName(value)}`
                            : `Elegir ícono opcional (${defaultCategoryHint})`
                    }
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/60 cursor-pointer ${
                        compact ? "h-7 px-2" : "h-9 px-2.5"
                    }`}
                >
                    {value ? (
                        <PropertyIcon
                            name={value}
                            className="size-3.5 text-[#0b1a30] dark:text-blue-300"
                        />
                    ) : (
                        <Sparkles className="size-3.5 text-slate-400" />
                    )}
                    {!compact && (
                        <span className="hidden sm:inline max-w-20 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {value ? formatReadableName(value) : "Ícono"}
                        </span>
                    )}
                    <ChevronDown className="size-3 text-slate-400" />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="start"
                className="w-80 rounded-2xl border-slate-200 bg-white p-3 shadow-xl sm:w-[440px] dark:border-white/10 dark:bg-[#0d1627]"
            >
                <div className="space-y-2.5">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Íconos Lucide {totalIconsCount > 0 ? `(${totalIconsCount})` : ""}
                        </span>
                        {value && (
                            <button
                                type="button"
                                onClick={() => {
                                    onChange(null);
                                    setOpen(false);
                                }}
                                className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                            >
                                Quitar ícono
                            </button>
                        )}
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar ícono (ej. pool, shield, key, home, car)..."
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 pr-7 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Category filter pills */}
                    {categorizedGroups.length > 0 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            <button
                                type="button"
                                onClick={() => setActiveCategory("all")}
                                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                    activeCategory === "all"
                                        ? "bg-[#0b1a30] text-white dark:bg-blue-600"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                                }`}
                            >
                                Todas ({totalIconsCount})
                            </button>
                            {categorizedGroups.map((group) => (
                                <button
                                    key={group.id}
                                    type="button"
                                    onClick={() => setActiveCategory(group.id)}
                                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                        activeCategory === group.id
                                            ? "bg-[#0b1a30] text-white dark:bg-blue-600"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                                    }`}
                                >
                                    {group.label} ({group.icons.length})
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Categorized Icon Grid */}
                    {isLoading ? (
                        <div className="flex h-48 items-center justify-center gap-2 text-xs text-slate-400">
                            <Spinner />
                            <span>Cargando catálogo de íconos...</span>
                        </div>
                    ) : visibleGroups.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            No se encontraron íconos con "{search}".
                        </p>
                    ) : (
                        <div className="max-h-72 space-y-4 overflow-y-auto pr-1">
                            {visibleGroups.map((group) => (
                                <div
                                    key={group.id}
                                    style={{
                                        contentVisibility: "auto",
                                        containIntrinsicSize: "0 180px",
                                    }}
                                    className="space-y-1.5"
                                >
                                    <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 backdrop-blur-xs dark:bg-[#0d1627]/95 dark:text-slate-400">
                                        <span>{group.label}</span>
                                        <span className="tabular-nums text-slate-400">
                                            {group.icons.length}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-7 gap-1 sm:grid-cols-8">
                                        {group.icons.map((entry) => {
                                            const Icon = entry.Component;
                                            const isSelected = value === entry.name;

                                            return (
                                                <button
                                                    key={entry.name}
                                                    type="button"
                                                    title={entry.readable}
                                                    onMouseEnter={() =>
                                                        setHoveredIconName(entry.readable)
                                                    }
                                                    onMouseLeave={() => setHoveredIconName(null)}
                                                    onClick={() => {
                                                        onChange(entry.name);
                                                        setOpen(false);
                                                        setSearch("");
                                                    }}
                                                    className={`flex items-center justify-center rounded-lg p-2 transition-colors cursor-pointer ${
                                                        isSelected
                                                            ? "bg-[#0b1a30] text-white shadow-xs dark:bg-blue-600"
                                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                                    }`}
                                                >
                                                    <Icon className="size-4" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Footer status showing hovered or selected icon name */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400 dark:border-white/10">
                        <span className="truncate">
                            {hoveredIconName
                                ? `Ícono: ${hoveredIconName}`
                                : value
                                  ? `Seleccionado: ${formatReadableName(value)}`
                                  : "Selecciona un ícono opcional"}
                        </span>
                    </div>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
