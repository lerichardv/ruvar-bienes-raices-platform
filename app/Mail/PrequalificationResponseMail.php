<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Prequalification;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PrequalificationResponseMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Prequalification $prequalification,
        public string $responseBody,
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

        $subjectTarget = $this->prequalification->property?->name
            ?? $this->prequalification->project?->name
            ?? 'tu solicitud';

        return new Envelope(
            replyTo: $replyTo,
            subject: "Respuesta a tu precalificación ({$subjectTarget}) - RUVAR Bienes Raíces",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'emails.prequalification-response',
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
