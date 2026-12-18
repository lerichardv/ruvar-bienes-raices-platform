import type { GalleryItem } from "@/components/image-gallery-field";
import type { TagItem } from "@/components/tag-list-editor";
import type { PropertyCurrency, PropertyListingType, GalleryMediaType } from "../properties/types";

export type ProjectTagItem = TagItem;
export type { GalleryItem };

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

export interface ProjectFaqFormItem {
    uid: string;
    question: string;
    answer: string;
}

export interface ProjectAssignedProperty {
    id: number;
    name: string;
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
    short_description: string | null;
    description: string | null;
    seo_description?: string | null;
    location: string;
    city: string | null;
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

export interface ProjectStats {
    total: number;
    active: number;
    assigned_properties: number;
    unassigned_properties: number;
    archived: number;
}

export interface ProjectFilters {
    search: string;
    status: string;
}

export interface ProjectFormData {
    name: string;
    location: string;
    city: string;
    short_description: string;
    description: string;
    is_active: boolean;
    amenities: ProjectTagItem[];
    faqs: ProjectFaqFormItem[];
    property_ids: number[];
    images: File[];
    deleted_image_ids: number[];
    existing_image_order: number[];
    image_order: string[];
    cover_selection: string;
}

export const PROJECT_AMENITY_SUGGESTIONS: ProjectTagItem[] = [
    { label: "Seguridad 24/7", icon: "ShieldCheck" },
    { label: "Casa Club", icon: "Building2" },
    { label: "Piscina Común", icon: "Waves" },
    { label: "Áreas Verdes", icon: "Trees" },
    { label: "Gimnasio", icon: "Dumbbell" },
    { label: "Parque Infantil", icon: "Sun" },
    { label: "Planta Eléctrica", icon: "Zap" },
    { label: "Sendero Ecológico", icon: "Compass" },
    { label: "Área de Co-working", icon: "Laptop" },
    { label: "Pet Park", icon: "PawPrint" },
];
