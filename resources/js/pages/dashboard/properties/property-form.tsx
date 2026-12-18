import {
    Bath,
    BedDouble,
    Building2,
    Car,
    DollarSign,
    FolderKanban,
    Globe,
    Layers,
    MapPin,
    Minus,
    Plus,
    Ruler,
    ScrollText,
    Sparkles,
    Tag,
} from "lucide-react";
import React from "react";
import { CitySelectField } from "@/components/dashboard/city-select-field";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { PropertyGalleryField } from "./property-gallery-field";
import { TagListEditor } from "./tag-list-editor";
import {
    formatPropertyPrice,
    type GalleryItem,
    type PropertyFormData,
    type PropertyProjectSummary,
    type PropertyTagItem,
    SQUARE_METERS_PER_VARA,
} from "./types";

interface PropertyFormProps {
    formId: string;
    data: PropertyFormData;
    setData: <K extends keyof PropertyFormData>(key: K, value: PropertyFormData[K]) => void;
    errors: Partial<Record<string, string>>;
    projects?: PropertyProjectSummary[];
    lockedProjectId?: number | null;
    galleryItems: GalleryItem[];
    coverUid: string;
    onAddFiles: (files: FileList | null) => void;
    onAddVideoFiles: (files: FileList | null) => void;
    onAddVideoLink: (url: string) => boolean;
    onSetVideoThumbnail: (uid: string, file: File) => void;
    onReorderGallery: (startIndex: number, endIndex: number) => void;
    onSelectCover: (uid: string) => void;
    onRemoveGalleryItem: (uid: string) => void;
    onSubmit: (e: React.FormEvent) => void;
}

const AMENITY_SUGGESTIONS: PropertyTagItem[] = [
    { label: "Piscina", icon: "Waves" },
    { label: "Seguridad 24/7", icon: "ShieldCheck" },
    { label: "Aire Acondicionado", icon: "Wind" },
    { label: "Terraza", icon: "Sun" },
    { label: "Jardín", icon: "Trees" },
    { label: "Cisterna", icon: "Droplets" },
    { label: "Área Social", icon: "Tv" },
    { label: "Planta Eléctrica", icon: "Zap" },
];

const RENTAL_RULE_SUGGESTIONS: PropertyTagItem[] = [
    { label: "Contrato mínimo de 12 meses", icon: "Calendar" },
    { label: "No se permiten mascotas", icon: "Ban" },
    { label: "Prohibido fumar en interiores", icon: "CigaretteOff" },
    { label: "Depósito de garantía (1 mes)", icon: "KeyRound" },
    { label: "Servicios públicos por cuenta del inquilino", icon: "Receipt" },
];

export function PropertyForm({
    formId,
    data,
    setData,
    errors,
    projects = [],
    lockedProjectId = null,
    galleryItems,
    coverUid,
    onAddFiles,
    onAddVideoFiles,
    onAddVideoLink,
    onSetVideoThumbnail,
    onReorderGallery,
    onSelectCover,
    onRemoveGalleryItem,
    onSubmit,
}: PropertyFormProps) {
    const handleAreaV2Change = (raw: string) => {
        setData("area_source_unit", "v2");
        setData("area_v2", raw);

        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed) && parsed >= 0) {
            setData("area_m2", (parsed * SQUARE_METERS_PER_VARA).toFixed(2));
        } else if (raw === "") {
            setData("area_m2", "");
        }
    };

    const handleAreaM2Change = (raw: string) => {
        setData("area_source_unit", "m2");
        setData("area_m2", raw);

        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed) && parsed >= 0) {
            setData("area_v2", (parsed / SQUARE_METERS_PER_VARA).toFixed(2));
        } else if (raw === "") {
            setData("area_v2", "");
        }
    };

    const stepNumber = (
        field: "bedrooms" | "bathrooms" | "floors" | "garage_capacity",
        delta: number,
        min: number,
    ) => {
        const current = Number(data[field] || 0);
        const next = Math.max(min, Math.round((current + delta) * 10) / 10);
        setData(field, next);
    };

    const numericPrice = parseFloat(data.price || "0");
    const formattedPricePreview = !Number.isNaN(numericPrice)
        ? formatPropertyPrice(numericPrice, data.currency, data.listing_type)
        : null;

    const numericDealPrice = parseFloat(data.deal_price || "0");
    const formattedDealPricePreview =
        data.has_deal && data.deal_price !== "" && !Number.isNaN(numericDealPrice)
            ? formatPropertyPrice(numericDealPrice, data.currency, data.listing_type)
            : null;

    const activeCoverItem =
        galleryItems.find((item) => item.uid === coverUid) ?? galleryItems[0] ?? null;
    const cleanDescriptionForSeo = data.description
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const seoDescriptionPreview =
        cleanDescriptionForSeo !== ""
            ? cleanDescriptionForSeo.length > 160
                ? `${cleanDescriptionForSeo.slice(0, 157)}...`
                : cleanDescriptionForSeo
            : `${data.name || "Propiedad"} ${data.listing_type === "rent" ? "en alquiler" : "en venta"} en RUVAR Bienes Raíces.`;
    const previewSlug =
        (data.name || "propiedad")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "propiedad";

    return (
        <form id={formId} noValidate onSubmit={onSubmit} className="space-y-7 pt-2">
            {/* Sección 1: Información General y Tipo de Operación */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Información General
                        </h3>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span
                            className={`text-xs font-semibold ${
                                data.is_active
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-slate-400"
                            }`}
                        >
                            {data.is_active ? "Propiedad Activa" : "Propiedad Inactiva"}
                        </span>
                        <Switch
                            checked={data.is_active}
                            onCheckedChange={(checked) => setData("is_active", checked)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-1.5 md:col-span-2">
                        <Label
                            htmlFor="property-name"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Nombre de la Propiedad *
                        </Label>
                        <Input
                            id="property-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            placeholder="Ej. Villa Residencial Las Colinas"
                            required
                            aria-invalid={Boolean(errors.name)}
                            className="rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.name && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Tipo de Operación *
                        </Label>
                        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => setData("listing_type", "sale")}
                                className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    data.listing_type === "sale"
                                        ? "bg-emerald-600 text-white shadow-2xs"
                                        : "text-slate-500 hover:text-slate-800 dark:text-slate-300"
                                }`}
                            >
                                En Venta
                            </button>
                            <button
                                type="button"
                                onClick={() => setData("listing_type", "rent")}
                                className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    data.listing_type === "rent"
                                        ? "bg-blue-600 text-white shadow-2xs"
                                        : "text-slate-500 hover:text-slate-800 dark:text-slate-300"
                                }`}
                            >
                                En Alquiler
                            </button>
                        </div>
                        {errors.listing_type && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.listing_type}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="property-city"
                            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            <MapPin className="size-3.5 text-slate-400" />
                            <span>Ciudad</span>
                        </Label>
                        <CitySelectField
                            id="property-city"
                            value={data.city}
                            onChange={(city) => setData("city", city)}
                            error={Boolean(errors.city)}
                        />
                        {errors.city && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.city}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="property-address"
                            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            <MapPin className="size-3.5 text-slate-400" />
                            <span>Dirección / Ubicación</span>
                        </Label>
                        <Input
                            id="property-address"
                            type="text"
                            value={data.address}
                            onChange={(e) => setData("address", e.target.value)}
                            placeholder="Ej. Lomas del Guijarro, Blvd. Morazán"
                            maxLength={255}
                            aria-invalid={Boolean(errors.address)}
                            className="rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.address && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.address}
                            </p>
                        )}
                    </div>
                </div>

                {(projects.length > 0 || lockedProjectId !== null) && (
                    <div className="space-y-1.5 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                        <Label
                            htmlFor="property-project"
                            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            <FolderKanban className="size-3.5 text-slate-400" />
                            <span>Proyecto Asignado (Opcional)</span>
                        </Label>
                        <Select
                            value={
                                lockedProjectId !== null
                                    ? String(lockedProjectId)
                                    : data.project_id || "none"
                            }
                            onValueChange={(value) => {
                                const nextProjectId = value === "none" ? "" : value;
                                setData("project_id", nextProjectId);
                                if (nextProjectId && !data.quantity) {
                                    setData("quantity", "1");
                                }
                            }}
                            disabled={lockedProjectId !== null}
                        >
                            <SelectTrigger
                                id="property-project"
                                aria-invalid={Boolean(errors.project_id)}
                                className="w-full rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                            >
                                <SelectValue placeholder="Sin proyecto asignado" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0d1627]">
                                <SelectItem value="none" className="text-xs">
                                    Sin proyecto asignado
                                </SelectItem>
                                {projects.map((project) => (
                                    <SelectItem
                                        key={project.id}
                                        value={String(project.id)}
                                        className="text-xs"
                                    >
                                        {project.name} — {project.location}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.project_id && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.project_id}
                            </p>
                        )}
                    </div>
                )}

                {(Boolean(data.project_id) || lockedProjectId !== null) && (
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="property-quantity"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Cantidad en el Proyecto *
                        </Label>
                        <Input
                            id="property-quantity"
                            type="number"
                            min={1}
                            max={10000}
                            step={1}
                            value={data.quantity}
                            onChange={(e) => setData("quantity", e.target.value)}
                            placeholder="1"
                            aria-invalid={Boolean(errors.quantity)}
                            className="w-full rounded-xl border-slate-200 bg-white text-xs sm:w-48 dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.quantity && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.quantity}
                            </p>
                        )}
                    </div>
                )}

                <div className="space-y-1.5 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                        <Label
                            htmlFor="property-short-description"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Descripción Corta (Para Tarjetas Públicas)
                        </Label>
                        <span className="text-[10px] font-semibold tabular-nums text-slate-400">
                            {data.short_description.length} / 320
                        </span>
                    </div>
                    <textarea
                        id="property-short-description"
                        rows={2}
                        maxLength={320}
                        value={data.short_description}
                        onChange={(e) => setData("short_description", e.target.value)}
                        placeholder="Resumen breve que se mostrará en las tarjetas del catálogo público..."
                        aria-invalid={Boolean(errors.short_description)}
                        className={`w-full rounded-xl border bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none dark:bg-slate-800 dark:text-slate-100 ${
                            errors.short_description
                                ? "border-destructive ring-[3px] ring-destructive/20 dark:ring-destructive/40"
                                : "border-slate-200 focus:border-slate-400 dark:border-slate-700"
                        }`}
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Se muestra como texto plano en las tarjetas públicas (sin formato
                        enriquecido).
                    </p>
                    {errors.short_description && (
                        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                            {errors.short_description}
                        </p>
                    )}
                </div>

                <div className="space-y-2 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label
                            htmlFor="property-description"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Descripción de la Propiedad (Meta Description SEO)
                        </Label>
                        <span
                            className={`text-[10px] font-bold tabular-nums ${
                                cleanDescriptionForSeo.length === 0
                                    ? "text-slate-400"
                                    : cleanDescriptionForSeo.length <= 160
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-amber-600 dark:text-amber-400"
                            }`}
                        >
                            {cleanDescriptionForSeo.length} / 160 caracteres óptimos para SEO
                        </span>
                    </div>

                    <RichTextEditor
                        id="property-description"
                        value={data.description}
                        onChange={(html) => setData("description", html)}
                        placeholder="Describe los acabados, entorno y diferenciadores de la propiedad. Este texto alimenta la etiqueta meta description del SEO..."
                        error={Boolean(errors.description)}
                    />
                    {errors.description && (
                        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                            {errors.description}
                        </p>
                    )}

                    {/* Live SEO & Open Graph Preview */}
                    <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-slate-800/70">
                        {activeCoverItem && (
                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                                <img
                                    src={activeCoverItem.url}
                                    alt={data.name || "OG Image"}
                                    className="size-full object-cover"
                                />
                            </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <Globe className="size-3" />
                                <span>Vista previa SEO (H1 · Meta Description · OG Image)</span>
                            </div>
                            <p className="truncate text-xs font-bold text-blue-700 dark:text-blue-400">
                                {data.name || "Nombre de la Propiedad"} - Ruvar Bienes Raíces
                            </p>
                            <p className="truncate text-[10px] text-emerald-700 dark:text-emerald-400">
                                /propiedades/{previewSlug}
                            </p>
                            <p className="line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                                {seoDescriptionPreview}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sección 2: Precio y Moneda */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <DollarSign className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Precio y Moneda
                        </h3>
                    </div>
                    {formattedPricePreview && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`rounded-lg bg-white px-2.5 py-1 text-xs font-black tabular-nums ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 ${
                                    formattedDealPricePreview
                                        ? "line-through text-slate-400"
                                        : "text-[#0b1a30] dark:text-white"
                                }`}
                            >
                                {formattedPricePreview}
                            </span>
                            {formattedDealPricePreview && (
                                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-black tabular-nums text-[#059669] ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-900">
                                    {formattedDealPricePreview}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Moneda *
                        </Label>
                        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => setData("currency", "USD")}
                                className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    data.currency === "USD"
                                        ? "bg-[#0b1a30] text-white shadow-2xs dark:bg-blue-600"
                                        : "text-slate-500 hover:text-slate-800 dark:text-slate-300"
                                }`}
                            >
                                $ Dólares
                            </button>
                            <button
                                type="button"
                                onClick={() => setData("currency", "HNL")}
                                className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    data.currency === "HNL"
                                        ? "bg-[#0b1a30] text-white shadow-2xs dark:bg-blue-600"
                                        : "text-slate-500 hover:text-slate-800 dark:text-slate-300"
                                }`}
                            >
                                L Lempiras
                            </button>
                        </div>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                        <Label
                            htmlFor="property-price"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Precio {data.listing_type === "rent" ? "Mensual" : "de Venta"} (
                            {data.currency}) *
                        </Label>
                        <Input
                            id="property-price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.price}
                            onChange={(e) => setData("price", e.target.value)}
                            placeholder={data.currency === "USD" ? "350000.00" : "8500000.00"}
                            required
                            aria-invalid={Boolean(errors.price)}
                            className="rounded-xl border-slate-200 bg-white text-xs font-bold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.price && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.price}
                            </p>
                        )}
                    </div>
                </div>

                {/* Switch y Campo de Precio de Oferta */}
                <div className="space-y-3 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <Label
                                htmlFor="property-has-deal"
                                className="text-xs font-bold text-slate-800 dark:text-slate-200"
                            >
                                Activar Precio de Oferta
                            </Label>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Muestra el precio original tachado y destaca el precio promocional.
                            </p>
                        </div>
                        <Switch
                            id="property-has-deal"
                            checked={data.has_deal}
                            onCheckedChange={(checked) => {
                                setData("has_deal", checked);
                                if (!checked) {
                                    setData("deal_price", "");
                                }
                            }}
                        />
                    </div>

                    {data.has_deal && (
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="property-deal-price"
                                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                            >
                                Precio de Oferta{" "}
                                {data.listing_type === "rent" ? "Mensual" : "de Venta"} (
                                {data.currency}) *
                            </Label>
                            <Input
                                id="property-deal-price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.deal_price}
                                onChange={(e) => setData("deal_price", e.target.value)}
                                placeholder={data.currency === "USD" ? "315000.00" : "7800000.00"}
                                required={data.has_deal}
                                aria-invalid={Boolean(errors.deal_price)}
                                className="rounded-xl border-emerald-300 bg-white text-xs font-bold tabular-nums focus:border-emerald-500 dark:border-emerald-800 dark:bg-slate-800"
                            />
                            {errors.deal_price && (
                                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                    {errors.deal_price}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Sección 3: Dimensiones y Áreas */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Ruler className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Dimensiones del Terreno y Construcción
                        </h3>
                    </div>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                        Cálculo automático: 1 v² = {SQUARE_METERS_PER_VARA} m²
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="property-area-v2"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Varas Cuadradas (v²) *
                            </Label>
                            {data.area_source_unit === "v2" && (
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                    Base
                                </span>
                            )}
                        </div>
                        <Input
                            id="property-area-v2"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={data.area_v2}
                            onChange={(e) => handleAreaV2Change(e.target.value)}
                            placeholder="Ej. 500.00"
                            required
                            aria-invalid={Boolean(errors.area_v2)}
                            className="rounded-xl border-slate-200 bg-white text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.area_v2 && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.area_v2}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="property-area-m2"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Metros Cuadrados (m²) *
                            </Label>
                            {data.area_source_unit === "m2" && (
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                    Base
                                </span>
                            )}
                        </div>
                        <Input
                            id="property-area-m2"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={data.area_m2}
                            onChange={(e) => handleAreaM2Change(e.target.value)}
                            placeholder="Ej. 349.37"
                            required
                            aria-invalid={Boolean(errors.area_m2)}
                            className="rounded-xl border-slate-200 bg-white text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.area_m2 && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.area_m2}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label
                            htmlFor="property-construction-area"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                            Área Construcción m² (Opcional)
                        </Label>
                        <Input
                            id="property-construction-area"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.construction_area_m2}
                            onChange={(e) => setData("construction_area_m2", e.target.value)}
                            placeholder="Ej. 280.00"
                            aria-invalid={Boolean(errors.construction_area_m2)}
                            className="rounded-xl border-slate-200 bg-white text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                        {errors.construction_area_m2 && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {errors.construction_area_m2}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Sección 4: Distribución y Capacidad */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center gap-2">
                    <Layers className="size-4 text-[#0b1a30] dark:text-blue-400" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                        Distribución y Capacidad
                    </h3>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {/* Habitaciones */}
                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <BedDouble className="size-3.5 text-slate-400" />
                            <span>Habitaciones</span>
                        </Label>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => stepNumber("bedrooms", -1, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Minus className="size-3.5" />
                            </button>
                            <input
                                type="number"
                                min={0}
                                value={data.bedrooms}
                                onChange={(e) =>
                                    setData(
                                        "bedrooms",
                                        Math.max(0, parseInt(e.target.value || "0", 10)),
                                    )
                                }
                                className="w-full bg-transparent text-center text-xs font-bold tabular-nums text-slate-900 focus:outline-none dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => stepNumber("bedrooms", 1, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                            </button>
                        </div>
                        {errors.bedrooms && (
                            <p className="text-[11px] font-medium text-rose-600">
                                {errors.bedrooms}
                            </p>
                        )}
                    </div>

                    {/* Baños (pasos de 0.5) */}
                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <Bath className="size-3.5 text-slate-400" />
                            <span>Baños (± 0.5)</span>
                        </Label>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => stepNumber("bathrooms", -0.5, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Minus className="size-3.5" />
                            </button>
                            <input
                                type="number"
                                step="0.5"
                                min="0"
                                value={data.bathrooms}
                                onChange={(e) =>
                                    setData(
                                        "bathrooms",
                                        Math.max(0, parseFloat(e.target.value || "0")),
                                    )
                                }
                                className="w-full bg-transparent text-center text-xs font-bold tabular-nums text-slate-900 focus:outline-none dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => stepNumber("bathrooms", 0.5, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                            </button>
                        </div>
                        {errors.bathrooms && (
                            <p className="text-[11px] font-medium text-rose-600">
                                {errors.bathrooms}
                            </p>
                        )}
                    </div>

                    {/* Pisos */}
                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <Layers className="size-3.5 text-slate-400" />
                            <span>Pisos</span>
                        </Label>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => stepNumber("floors", -1, 1)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Minus className="size-3.5" />
                            </button>
                            <input
                                type="number"
                                min={1}
                                value={data.floors}
                                onChange={(e) =>
                                    setData(
                                        "floors",
                                        Math.max(1, parseInt(e.target.value || "1", 10)),
                                    )
                                }
                                className="w-full bg-transparent text-center text-xs font-bold tabular-nums text-slate-900 focus:outline-none dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => stepNumber("floors", 1, 1)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                            </button>
                        </div>
                        {errors.floors && (
                            <p className="text-[11px] font-medium text-rose-600">{errors.floors}</p>
                        )}
                    </div>

                    {/* Garaje (carros) */}
                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <Car className="size-3.5 text-slate-400" />
                            <span>Garaje (carros)</span>
                        </Label>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => stepNumber("garage_capacity", -1, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Minus className="size-3.5" />
                            </button>
                            <input
                                type="number"
                                min={0}
                                value={data.garage_capacity}
                                onChange={(e) =>
                                    setData(
                                        "garage_capacity",
                                        Math.max(0, parseInt(e.target.value || "0", 10)),
                                    )
                                }
                                className="w-full bg-transparent text-center text-xs font-bold tabular-nums text-slate-900 focus:outline-none dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => stepNumber("garage_capacity", 1, 0)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                            </button>
                        </div>
                        {errors.garage_capacity && (
                            <p className="text-[11px] font-medium text-rose-600">
                                {errors.garage_capacity}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Sección 5: Galería de Imágenes (Drag & Drop con @hello-pangea/dnd) */}
            <PropertyGalleryField
                items={galleryItems}
                coverUid={coverUid}
                onAddFiles={onAddFiles}
                onAddVideoFiles={onAddVideoFiles}
                onAddVideoLink={onAddVideoLink}
                onSetVideoThumbnail={onSetVideoThumbnail}
                onReorder={onReorderGallery}
                onSelectCover={onSelectCover}
                onRemove={onRemoveGalleryItem}
                error={
                    errors.images ||
                    errors["images.0"] ||
                    errors.videos ||
                    errors["videos.0"] ||
                    errors.video_links ||
                    errors["video_links.0"] ||
                    errors.cover_selection
                }
            />

            {/* Sección 6: Amenidades Personalizadas */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-[#0b1a30] dark:text-blue-400" />
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                            Amenidades Personalizadas
                        </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        <Tag className="size-3" />
                        Ícono Lucide opcional por elemento
                    </span>
                </div>

                <TagListEditor
                    items={data.amenities}
                    onChange={(items) => setData("amenities", items)}
                    context="amenity"
                    placeholder="Ej. Piscina climatizada, Área de BBQ..."
                    suggestions={AMENITY_SUGGESTIONS}
                    addButtonLabel="Agregar"
                    emptyMessage="Aún no has agregado amenidades. Escribe una o selecciona de las sugerencias."
                    error={errors.amenities}
                />
            </section>

            {/* Sección 7: Reglas de Alquiler (solo si listing_type === 'rent') */}
            {data.listing_type === "rent" && (
                <section className="space-y-3 rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4 sm:p-5 dark:border-blue-900/40 dark:bg-blue-950/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ScrollText className="size-4 text-blue-700 dark:text-blue-400" />
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                                Reglas de Alquiler
                            </h3>
                        </div>
                        <span className="text-[10px] font-semibold text-blue-600/80 dark:text-blue-300">
                            Visible solo en propiedades en alquiler
                        </span>
                    </div>

                    <TagListEditor
                        items={data.rental_rules}
                        onChange={(items) => setData("rental_rules", items)}
                        context="rule"
                        placeholder="Ej. No se permiten mascotas, Horario de silencio 10 PM..."
                        suggestions={RENTAL_RULE_SUGGESTIONS}
                        addButtonLabel="Agregar Regla"
                        emptyMessage="No hay reglas registradas para este alquiler."
                        error={errors.rental_rules}
                    />
                </section>
            )}
        </form>
    );
}
