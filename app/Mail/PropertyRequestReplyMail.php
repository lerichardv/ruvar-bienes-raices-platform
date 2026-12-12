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

class PropertyRequestReplyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public PropertyRequest $propertyRequest,
        public string $emailSubject,
        public string $emailBody,
        public ?string $advisorName = null,
        public ?string $replyToAddress = null,
        public ?string $contactPhone = null,
    ) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $replyTo = $this->replyToAddress !== null && $this->replyToAddress !== ''
            ? [new Address($this->replyToAddress, $this->advisorName ?? 'RUVAR Bienes Raíces')]
            : [];

        return new Envelope(
            replyTo: $replyTo,
            subject: $this->emailSubject,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'emails.property-request-reply',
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
