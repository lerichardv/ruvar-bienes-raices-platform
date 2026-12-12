<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\PropertyRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewPropertyRequestAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $dashboardUrl;

    public string $logoUrl;

    public ?string $whatsappUrl;

    public function __construct(public PropertyRequest $propertyRequest)
    {
        $this->dashboardUrl = route('dashboard.property-requests.index');
        $this->logoUrl = asset('images/logo-white.png');

        $digits = preg_replace('/\D+/', '', $propertyRequest->phone) ?? '';
        $operation = $propertyRequest->listing_type->value === 'sale' ? 'vender' : 'alquilar';
        $greeting = "Hola {$propertyRequest->name}, te saludamos de RUVAR Bienes Raíces. Recibimos tu solicitud para {$operation} tu {$propertyRequest->property_type->label()} en {$propertyRequest->location}.";

        $this->whatsappUrl = $digits !== ''
            ? 'https://wa.me/'.$digits.'?text='.rawurlencode($greeting)
            : null;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $operationLabel = $this->propertyRequest->listing_type->label();
        $propertyTypeLabel = $this->propertyRequest->property_type->label();

        return new Envelope(
            replyTo: [
                new Address($this->propertyRequest->email, $this->propertyRequest->name),
            ],
            subject: "Nueva Solicitud ({$operationLabel}) — {$propertyTypeLabel} en {$this->propertyRequest->location}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.new-property-request-admin',
            text: 'emails.new-property-request-admin-text',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
