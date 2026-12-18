import type { PropertyCurrency } from "@/types/real-estate";

export type SearchPropertyType = "all" | "property" | "local" | "project";
export type SearchListingType = "all" | "sale" | "rent";
export type SearchCurrency = "all" | PropertyCurrency;
export type SearchScope = "all" | "properties" | "projects";
export type SearchSort = "relevance" | "price_asc" | "price_desc" | "newest";

export interface PublicSearchFilters {
    q: string;
    type: SearchPropertyType;
    listing_type: SearchListingType;
    currency: SearchCurrency;
    min_price: number | null;
    max_price: number | null;
    exclusive: boolean;
    bedrooms: number | null;
    scope: SearchScope;
    sort: SearchSort;
}

export interface PublicSearchCounts {
    total: number;
    properties: number;
    projects: number;
}

export interface BudgetOption {
    value: number;
    label: string;
}

export const DEFAULT_SEARCH_FILTERS: PublicSearchFilters = {
    q: "",
    type: "all",
    listing_type: "all",
    currency: "all",
    min_price: null,
    max_price: null,
    exclusive: false,
    bedrooms: null,
    scope: "all",
    sort: "relevance",
};

export const USD_BUDGET_OPTIONS: readonly BudgetOption[] = [
    { value: 1000, label: "$1,000" },
    { value: 2500, label: "$2,500" },
    { value: 5000, label: "$5,000" },
    { value: 100000, label: "$100,000" },
    { value: 200000, label: "$200,000" },
    { value: 350000, label: "$350,000" },
    { value: 500000, label: "$500,000" },
    { value: 750000, label: "$750,000" },
    { value: 1000000, label: "$1,000,000" },
    { value: 1500000, label: "$1,500,000" },
];

export const HNL_BUDGET_OPTIONS: readonly BudgetOption[] = [
    { value: 25000, label: "L 25,000" },
    { value: 50000, label: "L 50,000" },
    { value: 2500000, label: "L 2,500,000" },
    { value: 5000000, label: "L 5,000,000" },
    { value: 8000000, label: "L 8,000,000" },
    { value: 12000000, label: "L 12,000,000" },
    { value: 18000000, label: "L 18,000,000" },
    { value: 25000000, label: "L 25,000,000" },
];

export const SEARCH_PROPERTY_TYPE_OPTIONS: ReadonlyArray<{
    value: SearchPropertyType;
    label: string;
}> = [
    { value: "all", label: "Todos los tipos" },
    { value: "property", label: "Propiedades" },
    { value: "local", label: "Locales" },
    { value: "project", label: "Proyectos" },
];

export const SEARCH_LISTING_TYPE_OPTIONS: ReadonlyArray<{
    value: SearchListingType;
    label: string;
}> = [
    { value: "all", label: "Ambas" },
    { value: "sale", label: "Compra" },
    { value: "rent", label: "Alquiler" },
];

export const SEARCH_SORT_OPTIONS: ReadonlyArray<{
    value: SearchSort;
    label: string;
}> = [
    { value: "relevance", label: "Más relevantes" },
    { value: "price_asc", label: "Menor precio" },
    { value: "price_desc", label: "Mayor precio" },
    { value: "newest", label: "Más recientes" },
];

export const SEARCH_BEDROOM_OPTIONS: ReadonlyArray<{
    value: string;
    label: string;
}> = [
    { value: "", label: "Cualquiera" },
    { value: "1", label: "1+ hab." },
    { value: "2", label: "2+ hab." },
    { value: "3", label: "3+ hab." },
    { value: "4", label: "4+ hab." },
    { value: "5", label: "5+ hab." },
];

export const HONDURAS_CITIES: readonly string[] = [
    // Principales mercados
    "Tegucigalpa",
    "San Pedro Sula",
    "Comayagua",
    "La Ceiba",
    "Choloma",
    "El Progreso",
    "Choluteca",
    "Danlí",
    "Siguatepeque",
    "Roatán",
    // Ciudades y municipios por orden alfabético
    "Agua Caliente",
    "Amapala",
    "Arizona",
    "Balfate",
    "Belén",
    "Bonito Oriental",
    "Brus Laguna",
    "Campamento",
    "Candelaria",
    "Cantarranas",
    "Caridad",
    "Catacamas",
    "Cedros",
    "Chinda",
    "Cofradía",
    "Colón",
    "Concepción del Norte",
    "Concepción del Sur",
    "Copán Ruinas",
    "Corquín",
    "Cucuyagua",
    "Dulce Nombre de Culmí",
    "El Negrito",
    "El Paraíso",
    "El Porvenir",
    "El Rosario",
    "El Triunfo",
    "Erandique",
    "Esparta",
    "Esquías",
    "Florida",
    "Goascorán",
    "Gracias",
    "Guaimaca",
    "Gualaco",
    "Guanaja",
    "Guarizama",
    "Guayape",
    "Güinope",
    "Intibucá",
    "Iriona",
    "Jacaleapa",
    "Jesús de Otoro",
    "Jícaro Galán",
    "Jocón",
    "José Santos Guardiola",
    "Juticalpa",
    "La Campa",
    "La Entrada",
    "La Esperanza",
    "La Iguala",
    "La Jigua",
    "La Libertad",
    "La Lima",
    "La Masica",
    "La Paz",
    "La Unión",
    "La Venta",
    "Langue",
    "Las Vegas",
    "Lepaera",
    "Lepaterique",
    "Limón",
    "Macuelizo",
    "Magdalena",
    "Manto",
    "Marcovia",
    "Marcala",
    "Meámbar",
    "Minas de Oro",
    "Morazán",
    "Morocelí",
    "Nacaome",
    "Namasigüe",
    "Naranjito",
    "Nueva Arcadia",
    "Nueva Frontera",
    "Ojojona",
    "Olanchito",
    "Omoa",
    "Orocuina",
    "Oropolí",
    "Patuca",
    "Pespire",
    "Petoa",
    "Pimienta",
    "Pinalejo",
    "Potrerillos",
    "Protección",
    "Puerto Cortés",
    "Puerto Lempira",
    "Quimistán",
    "Reitoca",
    "Saba",
    "Sabanagrande",
    "Salamá",
    "San Antonio de Cortés",
    "San Antonio de Flores",
    "San Esteban",
    "San Francisco de Becerra",
    "San Francisco de la Paz",
    "San Francisco de Yojoa",
    "San Ignacio",
    "San José",
    "San Juan Pueblo",
    "San Lorenzo",
    "San Luis",
    "San Manuel",
    "San Marcos",
    "San Marcos de Colón",
    "San Nicolás",
    "San Pedro de Tutule",
    "Santa Bárbara",
    "Santa Cruz de Yojoa",
    "Santa Elena",
    "Santa Fe",
    "Santa Lucía",
    "Santa María del Real",
    "Santa Rita",
    "Santa Rosa de Aguán",
    "Santa Rosa de Copán",
    "Sensenti",
    "Sinuapa",
    "Sonaguera",
    "Sulaco",
    "Talanga",
    "Tatumbla",
    "Taulabé",
    "Tela",
    "Teupasenti",
    "Tocoa",
    "Trinidad",
    "Trojes",
    "Trujillo",
    "Utila",
    "Valle de Ángeles",
    "Victoria",
    "Villa de San Antonio",
    "Villa de San Francisco",
    "Villanueva",
    "Yorito",
    "Yoro",
    "Yuscarán",
    "Zambrano",
];

export function normalizeSearchText(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

export function getBudgetOptions(currency: PropertyCurrency): readonly BudgetOption[] {
    return currency === "HNL" ? HNL_BUDGET_OPTIONS : USD_BUDGET_OPTIONS;
}

export function formatBudgetValue(value: number, currency: SearchCurrency): string {
    const symbol = currency === "HNL" ? "L " : "$";
    const formatted = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
    }).format(value);

    return `${symbol}${formatted}`;
}

export function getSearchTypeLabel(type: SearchPropertyType): string {
    return (
        SEARCH_PROPERTY_TYPE_OPTIONS.find((option) => option.value === type)?.label ??
        "Todos los tipos"
    );
}

export function getSearchListingTypeLabel(listingType: SearchListingType): string {
    return (
        SEARCH_LISTING_TYPE_OPTIONS.find((option) => option.value === listingType)?.label ??
        "Ambas"
    );
}

export function buildSearchQueryParams(
    filters: Partial<PublicSearchFilters>,
): Record<string, string | number> {
    const params: Record<string, string | number> = {};

    const trimmedQuery = filters.q?.trim() ?? "";
    if (trimmedQuery !== "") {
        params.q = trimmedQuery;
    }

    if (filters.type && filters.type !== "all") {
        params.type = filters.type;
    }

    if (filters.listing_type && filters.listing_type !== "all") {
        params.listing_type = filters.listing_type;
    }

    if (filters.currency && filters.currency !== "all") {
        params.currency = filters.currency;
    }

    if (typeof filters.min_price === "number" && filters.min_price > 0) {
        params.min_price = filters.min_price;
    }

    if (typeof filters.max_price === "number" && filters.max_price > 0) {
        params.max_price = filters.max_price;
    }

    if (filters.exclusive) {
        params.exclusive = 1;
    }

    if (typeof filters.bedrooms === "number" && filters.bedrooms > 0) {
        params.bedrooms = filters.bedrooms;
    }

    if (filters.scope && filters.scope !== "all") {
        params.scope = filters.scope;
    }

    if (filters.sort && filters.sort !== "relevance") {
        params.sort = filters.sort;
    }

    return params;
}

export function hasActiveSearchFilters(filters: PublicSearchFilters): boolean {
    return (
        filters.q.trim() !== "" ||
        filters.type !== "all" ||
        filters.listing_type !== "all" ||
        filters.currency !== "all" ||
        filters.min_price !== null ||
        filters.max_price !== null ||
        filters.exclusive ||
        filters.bedrooms !== null
    );
}

export function buildSearchWhatsAppMessage(filters: PublicSearchFilters): string {
    const parts: string[] = [];

    if (filters.q.trim() !== "") {
        parts.push(`ubicación "${filters.q.trim()}"`);
    }

    if (filters.type !== "all") {
        parts.push(`tipo "${getSearchTypeLabel(filters.type)}"`);
    }

    if (filters.listing_type !== "all") {
        parts.push(`operación "${getSearchListingTypeLabel(filters.listing_type)}"`);
    }

    if (filters.min_price !== null || filters.max_price !== null) {
        const minLabel =
            filters.min_price !== null
                ? formatBudgetValue(filters.min_price, filters.currency)
                : "cualquiera";
        const maxLabel =
            filters.max_price !== null
                ? formatBudgetValue(filters.max_price, filters.currency)
                : "sin límite";
        parts.push(`presupuesto ${minLabel} – ${maxLabel}`);
    }

    if (filters.exclusive) {
        parts.push("obra nueva / proyecto exclusivo");
    }

    if (filters.bedrooms !== null) {
        parts.push(`${filters.bedrooms}+ habitaciones`);
    }

    if (parts.length === 0) {
        return "Hola, me gustaría recibir asesoría para encontrar una propiedad o proyecto en RUVAR Bienes Raíces.";
    }

    return `Hola, estuve buscando en RUVAR Bienes Raíces con estos criterios: ${parts.join(", ")}. ¿Podrían recomendarme opciones disponibles?`;
}
