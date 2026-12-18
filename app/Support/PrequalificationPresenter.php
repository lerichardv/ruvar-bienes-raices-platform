<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Customer;
use App\Models\Prequalification;

final class PrequalificationPresenter
{
    /**
     * Format a Prequalification model for dashboard listing and detail sheets.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Prequalification $prequalification): array
    {
        $customer = $prequalification->relationLoaded('customer') && $prequalification->customer !== null
            ? self::customerSummary($prequalification->customer)
            : null;

        $property = $prequalification->relationLoaded('property') && $prequalification->property !== null
            ? [
                'id' => $prequalification->property->id,
                'name' => $prequalification->property->name,
                'slug' => $prequalification->property->slug,
                'property_type' => $prequalification->property->property_type?->value ?? 'property',
                'price' => (float) $prequalification->property->price,
                'currency' => $prequalification->property->currency?->value ?? 'HNL',
            ]
            : null;

        $project = $prequalification->relationLoaded('project') && $prequalification->project !== null
            ? [
                'id' => $prequalification->project->id,
                'name' => $prequalification->project->name,
                'slug' => $prequalification->project->slug,
                'location' => $prequalification->project->location,
            ]
            : null;

        $responder = $prequalification->relationLoaded('responder') && $prequalification->responder !== null
            ? [
                'id' => $prequalification->responder->id,
                'name' => $prequalification->responder->name,
                'email' => $prequalification->responder->email,
            ]
            : null;

        $assignedAgent = $prequalification->relationLoaded('assignedAgent') && $prequalification->assignedAgent !== null
            ? [
                'id' => $prequalification->assignedAgent->id,
                'name' => $prequalification->assignedAgent->name,
                'email' => $prequalification->assignedAgent->email,
            ]
            : null;

        $customerHistory = [];
        if ($prequalification->relationLoaded('customer') && $prequalification->customer !== null && $prequalification->customer->relationLoaded('prequalifications')) {
            $customerHistory = $prequalification->customer->prequalifications
                ->map(fn (Prequalification $item): array => self::historyItemToArray($item))
                ->values()
                ->all();
        }

        return [
            'id' => $prequalification->id,
            'customer_id' => $prequalification->customer_id,
            'customer' => $customer,
            'customer_history' => $customerHistory,
            'property_id' => $prequalification->property_id,
            'property' => $property,
            'project_id' => $prequalification->project_id,
            'project' => $project,
            'city' => $prequalification->city,
            'income_type' => $prequalification->income_type->value,
            'income_type_label' => $prequalification->income_type->label(),
            'income_value' => (float) $prequalification->income_value,
            'employment_tenure' => $prequalification->employment_tenure,
            'status' => $prequalification->status->value,
            'status_label' => $prequalification->status->label(),
            'admin_response' => $prequalification->admin_response,
            'responded_at' => $prequalification->responded_at?->format('d/m/Y H:i'),
            'responded_at_human' => $prequalification->responded_at?->diffForHumans(),
            'responder' => $responder,
            'assigned_to' => $prequalification->assigned_to,
            'assigned_agent' => $assignedAgent,
            'created_at' => $prequalification->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'created_at_human' => $prequalification->created_at?->diffForHumans() ?? 'Reciente',
        ];
    }

    /**
     * Format a consolidated Customer model with all linked prequalifications.
     *
     * @return array<string, mixed>
     */
    public static function customerToArray(Customer $customer): array
    {
        $prequalifications = $customer->relationLoaded('prequalifications')
            ? $customer->prequalifications
                ->map(fn (Prequalification $item): array => self::historyItemToArray($item))
                ->values()
                ->all()
            : [];

        return [
            ...self::customerSummary($customer),
            'prequalifications_count' => $customer->prequalifications_count ?? count($prequalifications),
            'prequalifications' => $prequalifications,
            'created_at' => $customer->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $customer->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function customerSummary(Customer $customer): array
    {
        return [
            'id' => $customer->id,
            'dni' => $customer->dni,
            'name' => $customer->name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'city' => $customer->city,
            'income_type' => $customer->income_type->value,
            'income_type_label' => $customer->income_type->label(),
            'income_value' => (float) $customer->income_value,
            'employment_tenure' => $customer->employment_tenure,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function historyItemToArray(Prequalification $item): array
    {
        return [
            'id' => $item->id,
            'status' => $item->status->value,
            'status_label' => $item->status->label(),
            'income_type' => $item->income_type->value,
            'income_type_label' => $item->income_type->label(),
            'income_value' => (float) $item->income_value,
            'employment_tenure' => $item->employment_tenure,
            'city' => $item->city,
            'admin_response' => $item->admin_response,
            'responded_at' => $item->responded_at?->format('d/m/Y H:i'),
            'created_at' => $item->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'property' => $item->relationLoaded('property') && $item->property !== null
                ? [
                    'id' => $item->property->id,
                    'name' => $item->property->name,
                    'slug' => $item->property->slug,
                    'property_type' => $item->property->property_type?->value ?? 'property',
                ]
                : null,
            'project' => $item->relationLoaded('project') && $item->project !== null
                ? [
                    'id' => $item->project->id,
                    'name' => $item->project->name,
                    'slug' => $item->project->slug,
                ]
                : null,
        ];
    }
}
