<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyListingType;
use App\Enums\PropertyRequestStatus;
use App\Enums\PropertySubmissionType;
use App\Mail\NewPropertyRequestAdminMail;
use App\Models\PropertyRequest;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PropertyRequestSubmissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_submit_property_listing_request_with_all_fields(): void
    {
        Mail::fake();
        Setting::where('key', 'email')->update(['value' => 'publico@ruvarbienesraices.com']);
        Setting::where('key', 'notifications_email')->update(['value' => 'alertas@ruvarbienesraices.com']);

        $response = $this->from(route('home'))
            ->post(route('property-requests.store'), [
                'property_type' => PropertySubmissionType::House->value,
                'listing_type' => PropertyListingType::Sale->value,
                'name' => 'María Fernanda López',
                'phone' => '+504 9988-7766',
                'email' => 'maria.lopez@example.com',
                'location' => 'Lomas del Guijarro, Tegucigalpa',
                'message' => 'Casa de 4 habitaciones con piscina y vista panorámica.',
                'website' => '',
            ]);

        $response->assertRedirect(route('home'));
        $response->assertSessionHas('success');

        $record = PropertyRequest::query()->firstOrFail();

        $this->assertSame(PropertySubmissionType::House, $record->property_type);
        $this->assertSame(PropertyListingType::Sale, $record->listing_type);
        $this->assertSame('María Fernanda López', $record->name);
        $this->assertSame('+504 9988-7766', $record->phone);
        $this->assertSame('maria.lopez@example.com', $record->email);
        $this->assertSame('Lomas del Guijarro, Tegucigalpa', $record->location);
        $this->assertSame('Casa de 4 habitaciones con piscina y vista panorámica.', $record->message);
        $this->assertSame(PropertyRequestStatus::New, $record->status);

        Mail::assertSent(NewPropertyRequestAdminMail::class, function (NewPropertyRequestAdminMail $mail) use ($record): bool {
            return $mail->hasTo('alertas@ruvarbienesraices.com')
                && ! $mail->hasTo('publico@ruvarbienesraices.com')
                && $mail->hasReplyTo($record->email, $record->name)
                && $mail->propertyRequest->is($record);
        });
    }

    public function test_guest_can_submit_request_without_optional_message(): void
    {
        $response = $this->from(route('home'))
            ->post(route('property-requests.store'), [
                'property_type' => PropertySubmissionType::Apartment->value,
                'listing_type' => PropertyListingType::Rent->value,
                'name' => 'Carlos Méndez',
                'phone' => '+504 8811-2233',
                'email' => 'carlos.mendez@example.com',
                'location' => 'Colonia Palmira, Tegucigalpa',
                'message' => '   ',
            ]);

        $response->assertRedirect(route('home'));

        $this->assertDatabaseHas('property_requests', [
            'email' => 'carlos.mendez@example.com',
            'property_type' => 'apartment',
            'listing_type' => 'rent',
            'message' => null,
            'status' => 'new',
        ]);
    }

    public function test_submission_validates_required_fields_and_enums(): void
    {
        $response = $this->post(route('property-requests.store'), [
            'property_type' => 'invalid-type',
            'listing_type' => 'exchange',
            'name' => '',
            'phone' => '123',
            'email' => 'not-an-email',
            'location' => '',
        ]);

        $response->assertSessionHasErrors([
            'property_type',
            'listing_type',
            'name',
            'phone',
            'email',
            'location',
        ]);

        $this->assertDatabaseCount('property_requests', 0);
    }

    public function test_submission_rejects_filled_honeypot_field(): void
    {
        $response = $this->post(route('property-requests.store'), [
            'property_type' => PropertySubmissionType::Land->value,
            'listing_type' => PropertyListingType::Sale->value,
            'name' => 'Spam Bot',
            'phone' => '+504 9999-0000',
            'email' => 'spam@example.com',
            'location' => 'Centro',
            'website' => 'https://spam.example.com',
        ]);

        $response->assertSessionHasErrors(['website']);
        $this->assertDatabaseCount('property_requests', 0);
    }

    public function test_submission_endpoint_enforces_rate_limiting(): void
    {
        $payload = [
            'property_type' => PropertySubmissionType::House->value,
            'listing_type' => PropertyListingType::Sale->value,
            'name' => 'Propietario Prueba',
            'phone' => '+504 9900-1122',
            'email' => 'propietario@example.com',
            'location' => 'El Hatillo',
        ];

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post(route('property-requests.store'), $payload)->assertRedirect();
        }

        $this->post(route('property-requests.store'), $payload)->assertStatus(429);
    }

    public function test_submission_skips_admin_email_when_notifications_email_setting_is_empty(): void
    {
        Mail::fake();
        Setting::where('key', 'notifications_email')->update(['value' => null]);
        config()->set('mail.admin.address', 'fallback@ruvarbienesraices.com');

        $this->from(route('home'))
            ->post(route('property-requests.store'), [
                'property_type' => PropertySubmissionType::Office->value,
                'listing_type' => PropertyListingType::Rent->value,
                'name' => 'Andrea Torres',
                'phone' => '+504 9876-5432',
                'email' => 'andrea@example.com',
                'location' => 'Torre Metrópolis',
            ])
            ->assertRedirect(route('home'));

        $this->assertDatabaseHas('property_requests', [
            'email' => 'andrea@example.com',
        ]);

        Mail::assertNothingSent();
    }

    public function test_admin_notification_mailable_renders_branded_html_and_plain_text(): void
    {
        $propertyRequest = PropertyRequest::factory()->create([
            'property_type' => PropertySubmissionType::House,
            'listing_type' => PropertyListingType::Sale,
            'name' => 'María Fernanda López',
            'phone' => '+504 9988-7766',
            'email' => 'maria.lopez@example.com',
            'location' => 'Lomas del Guijarro, Tegucigalpa',
            'message' => 'Casa con jardín amplio y seguridad 24/7.',
        ]);

        $mailable = new NewPropertyRequestAdminMail($propertyRequest);

        $mailable->assertSeeInHtml('RUVAR Bienes Raíces');
        $mailable->assertSeeInHtml('María Fernanda López');
        $mailable->assertSeeInHtml('Lomas del Guijarro, Tegucigalpa');
        $mailable->assertSeeInHtml('Casa con jardín amplio y seguridad 24/7.');
        $mailable->assertSeeInHtml(route('dashboard.property-requests.index'));

        $mailable->assertSeeInText('RUVAR BIENES RAÍCES');
        $mailable->assertSeeInText('María Fernanda López');
        $mailable->assertSeeInText('Lomas del Guijarro, Tegucigalpa');
        $mailable->assertSeeInText(route('dashboard.property-requests.index'));
    }

    public function test_resend_and_smtp_mailers_are_both_resolvable_from_configuration(): void
    {
        config()->set('services.resend.key', 're_test_123456789');

        $this->assertNotNull(Mail::mailer('smtp'));
        $this->assertNotNull(Mail::mailer('resend'));
    }
}
