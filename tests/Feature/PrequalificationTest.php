<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\IncomeType;
use App\Enums\PrequalificationStatus;
use App\Mail\PrequalificationReceivedMail;
use App\Mail\PrequalificationResponseMail;
use App\Models\Customer;
use App\Models\Permission;
use App\Models\Prequalification;
use App\Models\Project;
use App\Models\Property;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PrequalificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_submit_prequalification_for_property_and_receives_confirmation_email(): void
    {
        Mail::fake();
        $property = Property::factory()->create();

        $response = $this->from(route('properties.show', $property->slug))
            ->post(route('prequalifications.store'), [
                'property_id' => $property->id,
                'dni' => '0801-1992-04567',
                'name' => 'Carlos Mendoza',
                'email' => 'carlos@example.com',
                'phone' => '+504 9911-2233',
                'city' => 'Tegucigalpa',
                'income_type' => IncomeType::Job->value,
                'income_value' => 45000,
                'employment_tenure' => '3 años',
            ]);

        $response->assertRedirect(route('properties.show', $property->slug));
        $response->assertSessionHas('success');

        $customer = Customer::query()->firstOrFail();
        $this->assertSame('0801199204567', $customer->dni);
        $this->assertSame('Carlos Mendoza', $customer->name);
        $this->assertSame(IncomeType::Job, $customer->income_type);
        $this->assertSame('3 años', $customer->employment_tenure);

        $prequalification = Prequalification::query()->firstOrFail();
        $this->assertSame($customer->id, $prequalification->customer_id);
        $this->assertSame($property->id, $prequalification->property_id);
        $this->assertSame(PrequalificationStatus::Pending, $prequalification->status);

        Mail::assertSent(PrequalificationReceivedMail::class, function (PrequalificationReceivedMail $mail): bool {
            return $mail->hasTo('carlos@example.com');
        });
    }

    public function test_returning_customer_with_same_dni_consolidates_and_links_new_project(): void
    {
        Mail::fake();
        $property = Property::factory()->create();
        $project = Project::factory()->create();

        $this->post(route('prequalifications.store'), [
            'property_id' => $property->id,
            'dni' => '0801-1992-04567',
            'name' => 'Carlos Mendoza',
            'email' => 'carlos@example.com',
            'phone' => '+504 9911-2233',
            'city' => 'Tegucigalpa',
            'income_type' => IncomeType::Job->value,
            'income_value' => 45000,
            'employment_tenure' => '3 años',
        ])->assertRedirect();

        $this->post(route('prequalifications.store'), [
            'project_id' => $project->id,
            'dni' => '0801199204567',
            'name' => 'Carlos A. Mendoza',
            'email' => 'carlos.nuevo@example.com',
            'phone' => '+504 9911-4455',
            'city' => 'San Pedro Sula',
            'income_type' => IncomeType::Independent->value,
            'income_value' => 60000,
        ])->assertRedirect();

        $this->assertSame(1, Customer::query()->count());
        $this->assertSame(2, Prequalification::query()->count());

        $customer = Customer::query()->firstOrFail();
        $this->assertSame('Carlos A. Mendoza', $customer->name);
        $this->assertSame('carlos.nuevo@example.com', $customer->email);
        $this->assertSame(IncomeType::Independent, $customer->income_type);
        $this->assertNull($customer->employment_tenure);
        $this->assertSame(2, $customer->prequalifications()->count());
    }

    public function test_employment_tenure_is_required_when_income_type_is_job(): void
    {
        $property = Property::factory()->create();

        $response = $this->post(route('prequalifications.store'), [
            'property_id' => $property->id,
            'dni' => '0801199500011',
            'name' => 'Ana García',
            'email' => 'ana@example.com',
            'phone' => '+504 8800-1122',
            'city' => 'Tegucigalpa',
            'income_type' => IncomeType::Job->value,
            'income_value' => 30000,
        ]);

        $response->assertSessionHasErrors(['employment_tenure']);
    }

    public function test_authorized_admin_can_view_dashboard_and_send_response_email(): void
    {
        Mail::fake();

        $role = Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrador']);
        $viewPerm = Permission::firstOrCreate(
            ['module' => 'precalificaciones', 'action' => 'view'],
            ['name' => 'Ver Precalificaciones'],
        );
        $managePerm = Permission::firstOrCreate(
            ['module' => 'precalificaciones', 'action' => 'manage'],
            ['name' => 'Gestionar Precalificaciones'],
        );
        $role->permissions()->sync([$viewPerm->id, $managePerm->id]);

        $admin = User::factory()->create(['role_id' => $role->id]);

        $customer = Customer::factory()->create(['email' => 'cliente@example.com']);
        $property = Property::factory()->create();
        $prequalification = Prequalification::factory()->create([
            'customer_id' => $customer->id,
            'property_id' => $property->id,
            'status' => PrequalificationStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->get(route('dashboard.prequalifications.index'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(route('dashboard.customers.index'))
            ->assertOk();

        $this->actingAs($admin)
            ->post(route('dashboard.prequalifications.respond', $prequalification), [
                'status' => PrequalificationStatus::Approved->value,
                'admin_response' => '¡Felicidades! Has precalificado para un financiamiento de hasta L 2,500,000.',
            ])
            ->assertRedirect();

        $prequalification->refresh();
        $this->assertSame(PrequalificationStatus::Approved, $prequalification->status);
        $this->assertNotNull($prequalification->responded_at);
        $this->assertSame($admin->id, $prequalification->responded_by);

        Mail::assertSent(PrequalificationResponseMail::class, function (PrequalificationResponseMail $mail): bool {
            return $mail->hasTo('cliente@example.com');
        });
    }

    public function test_unauthorized_user_cannot_access_prequalifications_or_customers_dashboard(): void
    {
        $role = Role::firstOrCreate(['slug' => 'editor'], ['name' => 'Editor']);
        $user = User::factory()->create(['role_id' => $role->id]);

        $this->actingAs($user)
            ->get(route('dashboard.prequalifications.index'))
            ->assertForbidden();

        $this->actingAs($user)
            ->get(route('dashboard.customers.index'))
            ->assertForbidden();
    }
}
