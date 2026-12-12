import type { PropertyCurrency } from "@/types/real-estate";

export interface MortgageSummary {
    propertyPrice: number;
    downPaymentPercent: number;
    downPaymentAmount: number;
    loanAmount: number;
    annualInterestRate: number;
    termYears: number;
    totalMonths: number;
    monthlyPayment: number;
    totalPayment: number;
    totalInterest: number;
}

export interface AmortizationYearRow {
    year: number;
    principalPaid: number;
    interestPaid: number;
    totalPaid: number;
    endingBalance: number;
}

function roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateMortgage(
    propertyPrice: number,
    downPaymentPercent: number,
    annualInterestRate: number,
    termYears: number,
): MortgageSummary {
    const price = roundMoney(Math.max(0, Number.isFinite(propertyPrice) ? propertyPrice : 0));
    const downPct = roundMoney(
        Math.max(0, Math.min(95, Number.isFinite(downPaymentPercent) ? downPaymentPercent : 0)),
    );
    const downAmount = roundMoney(price * (downPct / 100));
    const loanAmount = roundMoney(Math.max(0, price - downAmount));
    const rate =
        Math.round(
            Math.max(0, Number.isFinite(annualInterestRate) ? annualInterestRate : 0) * 1000,
        ) / 1000;
    const years = Math.max(1, Math.round(Number.isFinite(termYears) ? termYears : 1));
    const totalMonths = years * 12;

    if (loanAmount <= 0) {
        return {
            propertyPrice: price,
            downPaymentPercent: downPct,
            downPaymentAmount: downAmount,
            loanAmount: 0,
            annualInterestRate: rate,
            termYears: years,
            totalMonths,
            monthlyPayment: 0,
            totalPayment: 0,
            totalInterest: 0,
        };
    }

    const monthlyRate = rate / 100 / 12;
    let rawMonthly: number;

    if (monthlyRate <= 0) {
        rawMonthly = loanAmount / totalMonths;
    } else {
        const factor = (1 + monthlyRate) ** totalMonths;
        rawMonthly = loanAmount * ((monthlyRate * factor) / (factor - 1));
    }

    const monthlyPayment = roundMoney(rawMonthly);
    const totalPayment = roundMoney(monthlyPayment * totalMonths);
    const totalInterest = roundMoney(Math.max(0, totalPayment - loanAmount));

    return {
        propertyPrice: price,
        downPaymentPercent: downPct,
        downPaymentAmount: downAmount,
        loanAmount,
        annualInterestRate: rate,
        termYears: years,
        totalMonths,
        monthlyPayment,
        totalPayment,
        totalInterest,
    };
}

export function buildYearlyAmortizationSchedule(
    loanAmount: number,
    annualInterestRate: number,
    termYears: number,
): AmortizationYearRow[] {
    let balance = roundMoney(Math.max(0, loanAmount));
    const years = Math.max(1, Math.round(termYears));
    const totalMonths = years * 12;

    if (balance <= 0) {
        return [];
    }

    const monthlyRate = Math.max(0, annualInterestRate) / 100 / 12;
    const monthlyPayment =
        monthlyRate <= 0
            ? balance / totalMonths
            : balance *
              ((monthlyRate * (1 + monthlyRate) ** totalMonths) /
                  ((1 + monthlyRate) ** totalMonths - 1));

    const rows: AmortizationYearRow[] = [];

    for (let year = 1; year <= years; year++) {
        let yearPrincipal = 0;
        let yearInterest = 0;

        for (let month = 1; month <= 12; month++) {
            if (balance <= 0) {
                break;
            }

            const interest = balance * monthlyRate;
            const principal = Math.min(balance, monthlyPayment - interest);
            balance = Math.max(0, balance - principal);

            yearPrincipal += principal;
            yearInterest += interest;
        }

        rows.push({
            year,
            principalPaid: roundMoney(yearPrincipal),
            interestPaid: roundMoney(yearInterest),
            totalPaid: roundMoney(yearPrincipal + yearInterest),
            endingBalance: roundMoney(balance),
        });
    }

    return rows;
}

export function formatCurrencyAmount(amount: number, currency: PropertyCurrency): string {
    const symbol = currency === "USD" ? "$" : "L";
    const formatted = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);

    return `${symbol} ${formatted}`;
}
