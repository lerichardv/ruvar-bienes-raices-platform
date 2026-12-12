<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Bank;
use App\Models\FinancialCalculation;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BankAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_guest_is_redirected_from_dashboard_calculator(): void
    {
        $this->get(route('dashboard.calculator.index'))
            ->assertRedirect(route('login'));
    }

    public function test_user_without_calculadora_permission_is_forbidden(): void
    {
        $noAccessRole = Role::create([
            'name' => 'Sin Acceso Calculadora',
            'slug' => 'sin-acceso-calculadora',
        ]);
        $user = User::factory()->create(['role_id' => $noAccessRole->id]);
        $bank = Bank::factory()->create();
        $calculation = FinancialCalculation::factory()->create();

        $this->actingAs($user)->get(route('dashboard.calculator.index'))->assertForbidden();
        $this->actingAs($user)->post(route('dashboard.banks.store'), $this->validBankPayload())->assertForbidden();
        $this->actingAs($user)->put(route('dashboard.banks.update', $bank), $this->validBankPayload())->assertForbidden();
        $this->actingAs($user)->patch(route('dashboard.banks.toggle-status', $bank))->assertForbidden();
        $this->actingAs($user)->delete(route('dashboard.banks.destroy', $bank))->assertForbidden();
        $this->actingAs($user)->delete(route('dashboard.calculator.history.destroy', $calculation))->assertForbidden();
    }

    public function test_view_only_user_can_read_dashboard_calculator_but_cannot_mutate(): void
    {
        $asesor = User::where('email', 'sofia.martinez@ruvar.com')->firstOrFail();
        $bank = Bank::factory()->create();
        $calculation = FinancialCalculation::factory()->create();

        $this->actingAs($asesor)
            ->get(route('dashboard.calculator.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/calculator/index')
                ->where('can.manage', false)
                ->where('auth.permissions.calculadora.view', true)
                ->where('auth.permissions.calculadora.manage', false)
            );

        $this->actingAs($asesor)->post(route('dashboard.banks.store'), $this->validBankPayload())->assertForbidden();
        $this->actingAs($asesor)->put(route('dashboard.banks.update', $bank), $this->validBankPayload())->assertForbidden();
        $this->actingAs($asesor)->patch(route('dashboard.banks.toggle-status', $bank))->assertForbidden();
        $this->actingAs($asesor)->delete(route('dashboard.banks.destroy', $bank))->assertForbidden();
        $this->actingAs($asesor)->delete(route('dashboard.calculator.history.destroy', $calculation))->assertForbidden();
    }

    /**
     * @return array<string, mixed>
     */
    private function validBankPayload(): array
    {
        return [
            'name' => 'Banco Nuevo',
            'annual_interest_rate' => 9.75,
            'min_down_payment_percent' => 10,
            'default_term_years' => 20,
            'max_term_years' => 30,
            'is_active' => true,
        ];
    }
}
