export type SettingTypeValue = "string" | "int" | "text" | "boolean" | "object" | "image" | "file";

export interface SettingObjectFieldMeta {
    key: string;
    label: string;
    placeholder?: string;
}

export interface SettingMeta {
    input_type?: string;
    placeholder?: string;
    fields?: SettingObjectFieldMeta[];
    [key: string]: unknown;
}

export interface SettingItem {
    id: number;
    key: string;
    label: string;
    description: string | null;
    group: string;
    type: SettingTypeValue;
    type_label: string;
    value: string | null;
    resolved_value: unknown;
    formatted_object_value: string | null;
    file_url: string | null;
    original_name: string | null;
    meta: SettingMeta;
    sort_order: number;
    updated_at: string;
}
