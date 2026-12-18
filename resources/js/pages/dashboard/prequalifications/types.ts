export type PrequalificationStatusValue =
    | "pending"
    | "in_review"
    | "approved"
    | "rejected"
    | "closed";

export type IncomeTypeValue = "job" | "independent";

export interface PrequalificationAgentSummary {
    id: number;
    name: string;
    email: string;
}

export interface PrequalificationCustomerSummary {
    id: number;
    dni: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    income_type: IncomeTypeValue;
    income_type_label: string;
    income_value: number;
    employment_tenure: string | null;
}

export interface PrequalificationHistoryItem {
    id: number;
    status: PrequalificationStatusValue;
    status_label: string;
    income_type: IncomeTypeValue;
    income_type_label: string;
    income_value: number;
    employment_tenure: string | null;
    city: string;
    admin_response: string | null;
    responded_at: string | null;
    created_at: string;
    property: {
        id: number;
        name: string;
        slug: string;
        property_type: string;
    } | null;
    project: {
        id: number;
        name: string;
        slug: string;
    } | null;
}

export interface PrequalificationItem {
    id: number;
    customer_id: number;
    customer: PrequalificationCustomerSummary | null;
    customer_history: PrequalificationHistoryItem[];
    property_id: number | null;
    property: {
        id: number;
        name: string;
        slug: string;
        property_type: string;
        price: number;
        currency: string;
    } | null;
    project_id: number | null;
    project: {
        id: number;
        name: string;
        slug: string;
        location: string;
    } | null;
    city: string;
    income_type: IncomeTypeValue;
    income_type_label: string;
    income_value: number;
    employment_tenure: string | null;
    status: PrequalificationStatusValue;
    status_label: string;
    admin_response: string | null;
    responded_at: string | null;
    responded_at_human: string | null;
    responder: PrequalificationAgentSummary | null;
    assigned_to: number | null;
    assigned_agent: PrequalificationAgentSummary | null;
    created_at: string;
    created_at_human: string;
}

export interface ConsolidatedCustomerItem extends PrequalificationCustomerSummary {
    prequalifications_count: number;
    prequalifications: PrequalificationHistoryItem[];
    created_at: string;
    updated_at: string;
}

export interface PrequalificationStats {
    total: number;
    pending: number;
    in_review: number;
    approved: number;
    responded: number;
}

export const PREQUALIFICATION_STATUS_OPTIONS: Array<{
    value: PrequalificationStatusValue;
    label: string;
}> = [
    { value: "pending", label: "Pendiente" },
    { value: "in_review", label: "En Revisión" },
    { value: "approved", label: "Precalificado" },
    { value: "rejected", label: "No Precalificado" },
    { value: "closed", label: "Cerrada" },
];

export const PREQUALIFICATION_STATUS_BADGE_CLASSES: Record<PrequalificationStatusValue, string> = {
    pending:
        "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
    in_review:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    approved:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    rejected:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    closed: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function formatCurrencyHnl(value: number): string {
    return `L ${value.toLocaleString("es-HN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}
