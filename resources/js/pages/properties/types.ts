export type PropertyListingType = "sale" | "rent";
export type PropertyCurrency = "USD" | "HNL";
export type AreaUnit = "v2" | "m2";

export interface PropertyTagItem {
    label: string;
    icon: string | null;
}

export interface PropertyImageItem {
    id: number;
    url: string;
    original_name: string | null;
    sort_order: number;
    is_cover: boolean;
}

export type GalleryItem =
    | {
          uid: string;
          kind: "existing";
          id: number;
          url: string;
          name: string;
      }
    | {
          uid: string;
          kind: "new";
          file: File;
          url: string;
          name: string;
      };

export interface PropertyItem {
    id: number;
    name: string;
    slug: string;
    listing_type: PropertyListingType;
    listing_type_label: string;
    price: number;
    currency: PropertyCurrency;
    currency_symbol: string;
    has_deal: boolean;
    deal_price: number | null;
    area_v2: number;
    area_m2: number;
    construction_area_m2: number | null;
    bedrooms: number;
    bathrooms: number;
    floors: number;
    garage_capacity: number;
    amenities: PropertyTagItem[];
    rental_rules: PropertyTagItem[];
    is_active: boolean;
    cover_image_url: string | null;
    images: PropertyImageItem[];
    images_count: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface PropertyStats {
    total: number;
    for_sale: number;
    for_rent: number;
    active: number;
    archived: number;
}

export interface PropertyFilters {
    search: string;
    listing_type: string;
    status: string;
    currency: string;
}

export interface PropertyFormData {
    name: string;
    listing_type: PropertyListingType;
    price: string;
    currency: PropertyCurrency;
    has_deal: boolean;
    deal_price: string;
    area_source_unit: AreaUnit;
    area_v2: string;
    area_m2: string;
    construction_area_m2: string;
    bedrooms: number;
    bathrooms: number;
    floors: number;
    garage_capacity: number;
    amenities: PropertyTagItem[];
    rental_rules: PropertyTagItem[];
    is_active: boolean;
    images: File[];
    deleted_image_ids: number[];
    existing_image_order: number[];
    image_order: string[];
    cover_selection: string;
}

export const SQUARE_METERS_PER_VARA = 0.698737;

export function formatPropertyPrice(
    price: number,
    currency: PropertyCurrency,
    listingType: PropertyListingType,
): string {
    const symbol = currency === "USD" ? "$" : "L";
    const formatted = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(price);

    return listingType === "rent" ? `${symbol} ${formatted} / mes` : `${symbol} ${formatted}`;
}
