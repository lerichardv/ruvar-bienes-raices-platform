<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Bank;
use App\Models\FinancialCalculation;
use App\Models\User;
use Database\Seeders\BankSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BankManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
        $this->admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
    }

    public function test_dashboard_calculator_index_lists_banks_calculations_and_stats(): void
    {
        $this->seed(BankSeeder::class);
        $bank = Bank::firstOrFail();

        FinancialCalculation::factory()->create([
            'bank_id' => $bank->id,
            'bank_name_snapshot' => $bank->name,
            'is_custom_rate' => false,
        ]);
        FinancialCalculation::factory()->create([
            'is_custom_rate' => true,
        ]);

        $response = $this->actingAs($this->admin)
            ->get(route('dashboard.calculator.index'));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/calculator/index')
                ->has('banks', 5)
                ->has('calculations', 2)
                ->where('stats.total_banks', 5)
                ->where('stats.active_banks', 5)
                ->where('stats.total_calculations', 2)
                ->where('stats.custom_rate_calculations', 1)
                ->where('can.manage', true)
            );
    }

    public function test_manager_can_create_update_toggle_and_delete_bank_with_logo(): void
    {
        Storage::fake('public');

        $this->actingAs($this->admin)
            ->post(route('dashboard.banks.store'), [
                'name' => 'Banco Hipotecario',
                'annual_interest_rate' => 9.25,
                'min_down_payment_percent' => 15,
                'default_term_years' => 20,
                'max_term_years' => 30,
                'notes' => 'Tasa promocional',
                'sort_order' => 1,
                'is_active' => true,
                'logo' => UploadedFile::fake()->image('banco.png', 200, 200),
            ])
            ->assertRedirect();

        $bank = Bank::where('name', 'Banco Hipotecario')->firstOrFail();

        $this->assertSame(9.25, $bank->annual_interest_rate);
        $this->assertNotNull($bank->logo_path);
        Storage::disk('public')->assertExists($bank->logo_path);

        $oldLogoPath = $bank->logo_path;

        $this->actingAs($this->admin)
            ->put(route('dashboard.banks.update', $bank), [
                'name' => 'Banco Hipotecario Plus',
                'annual_interest_rate' => 8.75,
                'min_down_payment_percent' => 10,
                'default_term_years' => 15,
                'max_term_years' => 25,
                'is_active' => true,
                'clear_logo' => true,
            ])
            ->assertRedirect();

        $bank->refresh();
        $this->assertSame('Banco Hipotecario Plus', $bank->name);
        $this->assertSame(8.75, $bank->annual_interest_rate);
        $this->assertNull($bank->logo_path);
        Storage::disk('public')->assertMissing($oldLogoPath);

        $this->actingAs($this->admin)
            ->patch(route('dashboard.banks.toggle-status', $bank))
            ->assertRedirect();
        $this->assertFalse($bank->fresh()->is_active);

        $this->actingAs($this->admin)
            ->delete(route('dashboard.banks.destroy', $bank))
            ->assertRedirect();
        $this->assertSoftDeleted('banks', ['id' => $bank->id]);
    }

    public function test_manager_can_delete_calculation_history_record(): void
    {
        $calculation = FinancialCalculation::factory()->create();

        $this->actingAs($this->admin)
            ->delete(route('dashboard.calculator.history.destroy', $calculation))
            ->assertRedirect();

        $this->assertDatabaseMissing('financial_calculations', ['id' => $calculation->id]);
    }
}
