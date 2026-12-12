<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Support\MortgageCalculator;
use PHPUnit\Framework\TestCase;

class MortgageCalculatorTest extends TestCase
{
    public function test_calculates_standard_french_amortization_accurately(): void
    {
        // $200,000 property, 20% down ($40,000), $160,000 loan, 10% annual rate, 20 years (240 months)
        // Expected monthly payment: 160000 * (r*(1+r)^240)/((1+r)^240 - 1) = $1,544.03
        $result = MortgageCalculator::calculate(200000.0, 20.0, 10.0, 20);

        $this->assertSame(200000.0, $result['property_price']);
        $this->assertSame(20.0, $result['down_payment_percent']);
        $this->assertSame(40000.0, $result['down_payment_amount']);
        $this->assertSame(160000.0, $result['loan_amount']);
        $this->assertSame(240, $result['total_months']);
        $this->assertSame(1544.03, $result['monthly_payment']);
        $this->assertSame(370567.2, $result['total_payment']);
        $this->assertSame(210567.2, $result['total_interest']);
    }

    public function test_handles_zero_percent_interest_rate_without_division_by_zero(): void
    {
        $result = MortgageCalculator::calculate(120000.0, 0.0, 0.0, 10);

        $this->assertSame(120000.0, $result['loan_amount']);
        $this->assertSame(1000.0, $result['monthly_payment']);
        $this->assertSame(120000.0, $result['total_payment']);
        $this->assertSame(0.0, $result['total_interest']);
    }

    public function test_yearly_schedule_amortizes_balance_to_zero(): void
    {
        $schedule = MortgageCalculator::yearlySchedule(160000.0, 10.0, 20);

        $this->assertCount(20, $schedule);
        $this->assertSame(1, $schedule[0]['year']);
        $this->assertSame(20, $schedule[19]['year']);
        $this->assertSame(0.0, $schedule[19]['ending_balance']);
    }
}
