<?php

declare(strict_types=1);

namespace App\Support;

final class MortgageCalculator
{
    /**
     * Compute mortgage summary figures using standard French amortization (level monthly installments).
     *
     * @return array{
     *     property_price: float,
     *     down_payment_percent: float,
     *     down_payment_amount: float,
     *     loan_amount: float,
     *     annual_interest_rate: float,
     *     term_years: int,
     *     total_months: int,
     *     monthly_payment: float,
     *     total_payment: float,
     *     total_interest: float,
     * }
     */
    public static function calculate(
        float $propertyPrice,
        float $downPaymentPercent,
        float $annualInterestRate,
        int $termYears,
    ): array {
        $price = round(max(0.0, $propertyPrice), 2);
        $downPct = round(max(0.0, min(95.0, $downPaymentPercent)), 2);
        $downAmount = round($price * ($downPct / 100), 2);
        $loanAmount = round(max(0.0, $price - $downAmount), 2);
        $rate = round(max(0.0, $annualInterestRate), 3);
        $years = max(1, $termYears);
        $totalMonths = $years * 12;

        if ($loanAmount <= 0.0) {
            return [
                'property_price' => $price,
                'down_payment_percent' => $downPct,
                'down_payment_amount' => $downAmount,
                'loan_amount' => 0.0,
                'annual_interest_rate' => $rate,
                'term_years' => $years,
                'total_months' => $totalMonths,
                'monthly_payment' => 0.0,
                'total_payment' => 0.0,
                'total_interest' => 0.0,
            ];
        }

        $monthlyRate = ($rate / 100) / 12;

        if ($monthlyRate <= 0.0) {
            $rawMonthly = $loanAmount / $totalMonths;
        } else {
            $factor = (1 + $monthlyRate) ** $totalMonths;
            $rawMonthly = $loanAmount * (($monthlyRate * $factor) / ($factor - 1));
        }

        $monthlyPayment = round($rawMonthly, 2);
        $totalPayment = round($monthlyPayment * $totalMonths, 2);
        $totalInterest = round(max(0.0, $totalPayment - $loanAmount), 2);

        return [
            'property_price' => $price,
            'down_payment_percent' => $downPct,
            'down_payment_amount' => $downAmount,
            'loan_amount' => $loanAmount,
            'annual_interest_rate' => $rate,
            'term_years' => $years,
            'total_months' => $totalMonths,
            'monthly_payment' => $monthlyPayment,
            'total_payment' => $totalPayment,
            'total_interest' => $totalInterest,
        ];
    }

    /**
     * Build a yearly amortization schedule summary for display or inspection.
     *
     * @return list<array{
     *     year: int,
     *     principal_paid: float,
     *     interest_paid: float,
     *     total_paid: float,
     *     ending_balance: float,
     * }>
     */
    public static function yearlySchedule(
        float $loanAmount,
        float $annualInterestRate,
        int $termYears,
    ): array {
        $balance = round(max(0.0, $loanAmount), 2);
        $years = max(1, $termYears);
        $totalMonths = $years * 12;

        if ($balance <= 0.0) {
            return [];
        }

        $monthlyRate = (max(0.0, $annualInterestRate) / 100) / 12;

        if ($monthlyRate <= 0.0) {
            $monthlyPayment = $balance / $totalMonths;
        } else {
            $factor = (1 + $monthlyRate) ** $totalMonths;
            $monthlyPayment = $balance * (($monthlyRate * $factor) / ($factor - 1));
        }

        $schedule = [];

        for ($year = 1; $year <= $years; $year++) {
            $yearPrincipal = 0.0;
            $yearInterest = 0.0;

            for ($month = 1; $month <= 12; $month++) {
                if ($balance <= 0.0) {
                    break;
                }

                $interest = $balance * $monthlyRate;
                $principal = min($balance, $monthlyPayment - $interest);
                $balance = max(0.0, $balance - $principal);

                $yearPrincipal += $principal;
                $yearInterest += $interest;
            }

            $schedule[] = [
                'year' => $year,
                'principal_paid' => round($yearPrincipal, 2),
                'interest_paid' => round($yearInterest, 2),
                'total_paid' => round($yearPrincipal + $yearInterest, 2),
                'ending_balance' => round($balance, 2),
            ];
        }

        return $schedule;
    }
}
