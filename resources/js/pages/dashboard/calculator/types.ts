import type { PropertyCurrency } from "@/types/real-estate";

export interface BankItem {
    id: number;
    name: string;
    slug: string;
    logo_url: string | null;
    annual_interest_rate: number;
    min_down_payment_percent: number;
    default_term_years: number;
    max_term_years: number;
    notes: string | null;
    sort_order: number;
    is_active: boolean;
    calculations_count: number;
    created_at: string;
    updated_at: string;
}

export interface DashboardCalculationItem {
    id: number;
    property_id: number | null;
    property_name: string | null;
    property_slug: string | null;
    bank_id: number | null;
    bank_name: string;
    is_custom_rate: boolean;
    currency: PropertyCurrency;
    currency_symbol: string;
    property_price: number;
    down_payment_percent: number;
    down_payment_amount: number;
    loan_amount: number;
    annual_interest_rate: number;
    term_years: number;
    monthly_payment: number;
    total_payment: number;
    total_interest: number;
    user_name: string | null;
    created_at: string;
    created_at_human: string;
}

export interface CalculatorDashboardStats {
    total_banks: number;
    active_banks: number;
    average_rate: number;
    total_calculations: number;
    property_calculations: number;
    custom_rate_calculations: number;
}
