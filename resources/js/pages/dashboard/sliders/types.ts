import type { SlideActionTypeValue, SlideItem, SliderItem } from "@/types/real-estate";

export type { SlideActionTypeValue, SlideItem, SliderItem };

export interface SlidePropertyOption {
    id: number;
    name: string;
    slug: string;
    listing_type_label: string;
}

export interface SlideProjectOption {
    id: number;
    name: string;
    slug: string;
    location: string;
}

export interface SliderStats {
    total_sliders: number;
    active_sliders: number;
    total_slides: number;
    active_slides: number;
    hero_active: boolean;
}

export interface SliderFilters {
    search: string;
    status: string;
}

export interface SliderFormData {
    name: string;
    slug: string;
    description: string;
    autoplay: boolean;
    autoplay_interval_ms: number;
    show_arrows: boolean;
    show_indicators: boolean;
    is_active: boolean;
}

export interface SlideFormData {
    badge_text: string;
    badge_icon: string;
    title: string;
    description: string;
    button_label: string;
    button_action_type: SlideActionTypeValue;
    button_action: string;
    button_property_id: string;
    button_project_id: string;
    button_whatsapp_message: string;
    open_in_new_tab: boolean;
    is_active: boolean;
    image: File | null;
}
