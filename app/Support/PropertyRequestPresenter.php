<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\PropertyRequest;
use App\Models\PropertyRequestFollowUp;

final class PropertyRequestPresenter
{
    /**
     * Format a PropertyRequest model for dashboard listing and detail sheets.
     *
     * @return array<string, mixed>
     */
    public static function toArray(PropertyRequest $propertyRequest): array
    {
        $followUps = $propertyRequest->relationLoaded('followUps')
            ? $propertyRequest->followUps
                ->map(fn (PropertyRequestFollowUp $followUp): array => self::followUpToArray($followUp))
                ->values()
                ->all()
            : [];

        $assignedAgent = $propertyRequest->relationLoaded('assignedAgent') && $propertyRequest->assignedAgent !== null
            ? [
                'id' => $propertyRequest->assignedAgent->id,
                'name' => $propertyRequest->assignedAgent->name,
                'email' => $propertyRequest->assignedAgent->email,
            ]
            : null;

        return [
            'id' => $propertyRequest->id,
            'property_type' => $propertyRequest->property_type->value,
            'property_type_label' => $propertyRequest->property_type->label(),
            'listing_type' => $propertyRequest->listing_type->value,
            'listing_type_label' => $propertyRequest->listing_type->label(),
            'name' => $propertyRequest->name,
            'phone' => $propertyRequest->phone,
            'email' => $propertyRequest->email,
            'location' => $propertyRequest->location,
            'message' => $propertyRequest->message,
            'status' => $propertyRequest->status->value,
            'status_label' => $propertyRequest->status->label(),
            'assigned_to' => $propertyRequest->assigned_to,
            'assigned_agent' => $assignedAgent,
            'last_contacted_at' => $propertyRequest->last_contacted_at?->format('d/m/Y H:i'),
            'last_contacted_at_iso' => $propertyRequest->last_contacted_at?->toIso8601String(),
            'next_follow_up_at' => $propertyRequest->next_follow_up_at?->format('d/m/Y H:i'),
            'next_follow_up_at_input' => $propertyRequest->next_follow_up_at?->format('Y-m-d\TH:i'),
            'is_follow_up_overdue' => $propertyRequest->next_follow_up_at !== null
                && $propertyRequest->next_follow_up_at->isPast()
                && ! in_array($propertyRequest->status->value, ['qualified', 'closed'], true),
            'follow_ups' => $followUps,
            'follow_ups_count' => $propertyRequest->follow_ups_count ?? count($followUps),
            'created_at' => $propertyRequest->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'created_at_human' => $propertyRequest->created_at?->diffForHumans() ?? 'Reciente',
            'updated_at' => $propertyRequest->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }

    /**
     * Format a single PropertyRequestFollowUp model for timeline display.
     *
     * @return array<string, mixed>
     */
    public static function followUpToArray(PropertyRequestFollowUp $followUp): array
    {
        return [
            'id' => $followUp->id,
            'channel' => $followUp->channel->value,
            'channel_label' => $followUp->channel->label(),
            'subject' => $followUp->subject,
            'notes' => $followUp->notes,
            'contacted_at' => $followUp->contacted_at->format('d/m/Y H:i'),
            'contacted_at_human' => $followUp->contacted_at->diffForHumans(),
            'author' => $followUp->relationLoaded('author') && $followUp->author !== null
                ? [
                    'id' => $followUp->author->id,
                    'name' => $followUp->author->name,
                    'email' => $followUp->author->email,
                ]
                : null,
        ];
    }
}
