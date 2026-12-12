import type { PropertyListingType } from "@/types/real-estate";

export type PropertySubmissionTypeValue =
    | "house"
    | "apartment"
    | "land"
    | "commercial"
    | "office"
    | "warehouse"
    | "other";

export type PropertyRequestStatusValue =
    | "new"
    | "contacted"
    | "in_follow_up"
    | "qualified"
    | "closed";

export type FollowUpChannelValue = "note" | "call" | "whatsapp" | "email" | "meeting";

export interface PropertyRequestAgentSummary {
    id: number;
    name: string;
    email: string;
}

export interface PropertyRequestFollowUpItem {
    id: number;
    channel: FollowUpChannelValue;
    channel_label: string;
    subject: string | null;
    notes: string;
    contacted_at: string;
    contacted_at_human: string;
    author: PropertyRequestAgentSummary | null;
}

export interface PropertyRequestItem {
    id: number;
    property_type: PropertySubmissionTypeValue;
    property_type_label: string;
    listing_type: PropertyListingType;
    listing_type_label: string;
    name: string;
    phone: string;
    email: string;
    location: string;
    message: string | null;
    status: PropertyRequestStatusValue;
    status_label: string;
    assigned_to: number | null;
    assigned_agent: PropertyRequestAgentSummary | null;
    last_contacted_at: string | null;
    last_contacted_at_iso: string | null;
    next_follow_up_at: string | null;
    next_follow_up_at_input: string | null;
    is_follow_up_overdue: boolean;
    follow_ups: PropertyRequestFollowUpItem[];
    follow_ups_count: number;
    created_at: string;
    created_at_human: string;
    updated_at: string;
}

export interface PropertyRequestStats {
    total: number;
    new: number;
    in_follow_up: number;
    qualified: number;
    overdue: number;
}

export interface PropertyRequestFilters {
    search: string;
    status: string;
    listing_type: string;
    property_type: string;
    assigned_to: string;
}

export const STATUS_OPTIONS: { value: PropertyRequestStatusValue; label: string }[] = [
    { value: "new", label: "Nueva" },
    { value: "contacted", label: "Contactado" },
    { value: "in_follow_up", label: "En Seguimiento" },
    { value: "qualified", label: "Captada" },
    { value: "closed", label: "Cerrada" },
];

export const STATUS_BADGE_CLASSES: Record<PropertyRequestStatusValue, string> = {
    new: "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
    contacted:
        "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60",
    in_follow_up:
        "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    qualified:
        "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
    closed: "bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export const STATUS_DOT_CLASSES: Record<PropertyRequestStatusValue, string> = {
    new: "bg-sky-500",
    contacted: "bg-indigo-500",
    in_follow_up: "bg-amber-500",
    qualified: "bg-emerald-500",
    closed: "bg-slate-400",
};

export const FOLLOW_UP_CHANNEL_OPTIONS: {
    value: Exclude<FollowUpChannelValue, "email">;
    label: string;
}[] = [
    { value: "note", label: "Nota Interna" },
    { value: "call", label: "Llamada" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "meeting", label: "Visita / Reunión" },
];

export const CHANNEL_BADGE_CLASSES: Record<FollowUpChannelValue, string> = {
    note: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    call: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    whatsapp: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    email: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    meeting: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
};
