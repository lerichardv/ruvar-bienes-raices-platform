export interface SlideItem {
    id: number;
    slider_id: number;
    title: string;
    description: string | null;
    button_label: string | null;
    button_action: string | null;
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
    title: string;
    description: string;
    button_label: string;
    button_action: string;
    open_in_new_tab: boolean;
    is_active: boolean;
    image: File | null;
}
