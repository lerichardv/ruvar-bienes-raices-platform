<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\FollowUpChannel;
use App\Enums\PropertyListingType;
use App\Enums\PropertyRequestStatus;
use App\Enums\PropertySubmissionType;
use App\Mail\PropertyRequestReplyMail;
use App\Models\PropertyRequest;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PropertyRequestManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(SettingSeeder::class);
        $this->admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
    }

    public function test_dashboard_index_lists_property_requests_stats_and_pending_badge_count(): void
    {
        PropertyRequest::factory()->create([
            'name' => 'Ana Gabriela Cruz',
            'status' => PropertyRequestStatus::New,
        ]);
        PropertyRequest::factory()->inFollowUp()->create([
            'name' => 'Roberto Paz',
            'next_follow_up_at' => now()->subHour(),
        ]);
        PropertyRequest::factory()->create([
            'name' => 'Lucía Mejía',
            'status' => PropertyRequestStatus::Qualified,
        ]);

        $response = $this->actingAs($this->admin)
            ->get(route('dashboard.property-requests.index'));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/property-requests/index')
                ->has('requests', 3)
                ->where('stats.total', 3)
                ->where('stats.new', 1)
                ->where('stats.in_follow_up', 1)
                ->where('stats.qualified', 1)
                ->where('stats.overdue', 1)
                ->where('pendingPropertyRequestsCount', 1)
            );
    }

    public function test_manager_can_update_status_assigned_agent_and_next_follow_up(): void
    {
        $agente = User::where('email', 'carlos.ramirez@ruvar.com')->firstOrFail();
        $propertyRequest = PropertyRequest::factory()->create([
            'status' => PropertyRequestStatus::New,
        ]);

        $nextDate = now()->addDays(3)->format('Y-m-d\TH:i');

        $this->actingAs($this->admin)
            ->patch(route('dashboard.property-requests.update', $propertyRequest), [
                'status' => PropertyRequestStatus::InFollowUp->value,
                'assigned_to' => $agente->id,
                'next_follow_up_at' => $nextDate,
            ])
            ->assertRedirect();

        $propertyRequest->refresh();

        $this->assertSame(PropertyRequestStatus::InFollowUp, $propertyRequest->status);
        $this->assertSame($agente->id, $propertyRequest->assigned_to);
        $this->assertNotNull($propertyRequest->next_follow_up_at);
        $this->assertSame($this->admin->id, $propertyRequest->updated_by);
    }

    public function test_logging_customer_contact_follow_up_updates_timestamps_and_promotes_new_status(): void
    {
        $propertyRequest = PropertyRequest::factory()->create([
            'status' => PropertyRequestStatus::New,
            'assigned_to' => null,
            'last_contacted_at' => null,
        ]);

        $this->actingAs($this->admin)
            ->post(route('dashboard.property-requests.follow-ups.store', $propertyRequest), [
                'channel' => FollowUpChannel::Call->value,
                'notes' => 'Se conversó con la propietaria. Visita agendada para el viernes.',
                'next_follow_up_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
            ])
            ->assertRedirect();

        $propertyRequest->refresh();

        $this->assertSame(PropertyRequestStatus::Contacted, $propertyRequest->status);
        $this->assertSame($this->admin->id, $propertyRequest->assigned_to);
        $this->assertNotNull($propertyRequest->last_contacted_at);
        $this->assertNotNull($propertyRequest->next_follow_up_at);

        $this->assertDatabaseHas('property_request_follow_ups', [
            'property_request_id' => $propertyRequest->id,
            'user_id' => $this->admin->id,
            'channel' => FollowUpChannel::Call->value,
            'notes' => 'Se conversó con la propietaria. Visita agendada para el viernes.',
        ]);
    }

    public function test_logging_internal_note_does_not_mark_customer_as_contacted(): void
    {
        $propertyRequest = PropertyRequest::factory()->create([
            'status' => PropertyRequestStatus::New,
            'last_contacted_at' => null,
        ]);

        $this->actingAs($this->admin)
            ->post(route('dashboard.property-requests.follow-ups.store', $propertyRequest), [
                'channel' => FollowUpChannel::Note->value,
                'notes' => 'Pendiente revisar avalúo de la zona antes de llamar.',
            ])
            ->assertRedirect();

        $propertyRequest->refresh();

        $this->assertSame(PropertyRequestStatus::New, $propertyRequest->status);
        $this->assertNull($propertyRequest->last_contacted_at);
        $this->assertDatabaseCount('property_request_follow_ups', 1);
    }

    public function test_sending_email_dispatches_mailable_logs_follow_up_and_marks_contacted(): void
    {
        Mail::fake();

        $propertyRequest = PropertyRequest::factory()->create([
            'name' => 'Elena Morales',
            'email' => 'elena.morales@example.com',
            'property_type' => PropertySubmissionType::House,
            'listing_type' => PropertyListingType::Sale,
            'location' => 'Lomas del Mayab',
            'status' => PropertyRequestStatus::New,
        ]);

        $this->actingAs($this->admin)
            ->post(route('dashboard.property-requests.email.store', $propertyRequest), [
                'subject' => 'Seguimiento RUVAR — Tu casa en Lomas del Mayab',
                'body' => 'Hola Elena, nos gustaría agendar una visita esta semana.',
            ])
            ->assertRedirect();

        Mail::assertSent(PropertyRequestReplyMail::class, function (PropertyRequestReplyMail $mail) use ($propertyRequest): bool {
            return $mail->hasTo($propertyRequest->email)
                && $mail->hasReplyTo('contacto@ruvarbienesraices.com')
                && $mail->emailSubject === 'Seguimiento RUVAR — Tu casa en Lomas del Mayab';
        });

        $propertyRequest->refresh();
        $this->assertSame(PropertyRequestStatus::Contacted, $propertyRequest->status);
        $this->assertNotNull($propertyRequest->last_contacted_at);

        $this->assertDatabaseHas('property_request_follow_ups', [
            'property_request_id' => $propertyRequest->id,
            'user_id' => $this->admin->id,
            'channel' => FollowUpChannel::Email->value,
            'subject' => 'Seguimiento RUVAR — Tu casa en Lomas del Mayab',
            'notes' => 'Hola Elena, nos gustaría agendar una visita esta semana.',
        ]);
    }

    public function test_property_request_reply_mailable_renders_customer_and_property_details(): void
    {
        $propertyRequest = PropertyRequest::factory()->create([
            'name' => 'Elena Morales',
            'property_type' => PropertySubmissionType::House,
            'listing_type' => PropertyListingType::Sale,
            'location' => 'Lomas del Mayab',
        ]);

        $mailable = new PropertyRequestReplyMail(
            propertyRequest: $propertyRequest,
            emailSubject: 'Seguimiento RUVAR',
            emailBody: 'Coordinemos una visita esta semana.',
            advisorName: 'Ricardo Valladares',
            replyToAddress: 'contacto@ruvarbienesraices.com',
            contactPhone: '+504 9999-9999',
        );

        $mailable->assertSeeInHtml('Elena Morales');
        $mailable->assertSeeInHtml('Coordinemos una visita esta semana.');
        $mailable->assertSeeInHtml('Lomas del Mayab');
        $mailable->assertSeeInHtml('Casa');
        $mailable->assertSeeInHtml('En Venta');
        $mailable->assertSeeInText('Ricardo Valladares');
    }

    public function test_manager_can_soft_delete_property_request(): void
    {
        $propertyRequest = PropertyRequest::factory()->create();

        $this->actingAs($this->admin)
            ->delete(route('dashboard.property-requests.destroy', $propertyRequest))
            ->assertRedirect();

        $this->assertSoftDeleted('property_requests', ['id' => $propertyRequest->id]);
    }
}
