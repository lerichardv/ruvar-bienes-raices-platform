import type { GalleryItem } from "@/components/image-gallery-field";
import type { TagItem } from "@/components/tag-list-editor";

export type PropertyType = "property" | "local";
export type PropertyListingType = "sale" | "rent";
export type PropertyCurrency = "USD" | "HNL";
export type AreaUnit = "v2" | "m2";

export type PropertyTagItem = TagItem;
export type ProjectTagItem = TagItem;
export type { GalleryItem };

export interface PropertyProjectSummary {
    id: number;
    name: string;
    slug: string;
    location: string;
    is_active: boolean;
    is_archived?: boolean;
    cover_image_url: string | null;
}

export type GalleryMediaType = "image" | "video_upload" | "video_link";

export interface PropertyImageItem {
    id: number;
    media_type?: GalleryMediaType;
    url: string;
    external_url?: string | null;
    thumbnail_url?: string | null;
    original_name: string | null;
    sort_order: number;
    is_cover: boolean;
}

export interface PropertyItem {
    id: number;
    project_id: number | null;
    quantity?: number | null;
    project: PropertyProjectSummary | null;
    deleted_project_name: string | null;
    name: string;
    address: string | null;
    city?: string | null;
    slug: string;
    property_type?: PropertyType;
    short_description?: string | null;
    description: string | null;
    seo_description: string;
    seo_image_url: string | null;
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

export interface ProjectImageItem {
    id: number;
    media_type?: GalleryMediaType;
    url: string;
    external_url?: string | null;
    thumbnail_url?: string | null;
    original_name: string | null;
    sort_order: number;
    is_cover: boolean;
}

export interface ProjectFaqItem {
    id: number;
    question: string;
    answer: string;
    sort_order: number;
}

export interface ProjectAssignedProperty {
    id: number;
    name: string;
    address?: string | null;
    slug: string;
    listing_type: PropertyListingType;
    listing_type_label: string;
    price: number;
    currency: PropertyCurrency;
    has_deal: boolean;
    deal_price: number | null;
    is_active: boolean;
    cover_image_url: string | null;
}

export interface ProjectItem {
    id: number;
    name: string;
    slug: string;
    property_type?: PropertyType;
    short_description?: string | null;
    description: string | null;
    seo_description?: string | null;
    seo_image_url?: string | null;
    location: string;
    city?: string | null;
    amenities: ProjectTagItem[];
    is_active: boolean;
    cover_image_url: string | null;
    images: ProjectImageItem[];
    images_count: number;
    properties: ProjectAssignedProperty[];
    properties_count: number;
    property_ids: number[];
    faqs?: ProjectFaqItem[];
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export type SlideActionTypeValue = "custom" | "whatsapp" | "property" | "project";

export interface SlideItem {
    id: number;
    slider_id: number;
    badge_text: string | null;
    badge_icon: string | null;
    title: string;
    description: string | null;
    button_label: string | null;
    button_action_type: SlideActionTypeValue;
    button_action_type_label?: string;
    button_action: string | null;
    button_property_id: number | null;
    button_project_id: number | null;
    button_whatsapp_message: string | null;
    button_target_label?: string | null;
    open_in_new_tab: boolean;
    image_url: string;
    original_name: string | null;
    sort_order: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface SliderItem {
    id: number;
    name: string;
    slug: string;
    property_type?: PropertyType;
    description: string | null;
    autoplay: boolean;
    autoplay_interval_ms: number;
    show_arrows: boolean;
    show_indicators: boolean;
    is_active: boolean;
    slides: SlideItem[];
    slides_count: number;
    created_at: string;
    updated_at: string;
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
