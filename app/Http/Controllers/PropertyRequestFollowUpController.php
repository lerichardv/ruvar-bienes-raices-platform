<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\FollowUpChannel;
use App\Enums\PropertyRequestStatus;
use App\Http\Requests\PropertyRequests\StorePropertyRequestFollowUpRequest;
use App\Models\PropertyRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class PropertyRequestFollowUpController extends Controller
{
    /**
     * Log a customer follow-up interaction on a property request.
     */
    public function store(
        StorePropertyRequestFollowUpRequest $request,
        PropertyRequest $propertyRequest,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();
        $channel = FollowUpChannel::from((string) $validated['channel']);
        $now = Carbon::now();

        DB::transaction(function () use ($propertyRequest, $actor, $validated, $channel, $now, $request): void {
            $propertyRequest->followUps()->create([
                'user_id' => $actor->id,
                'channel' => $channel,
                'subject' => $validated['subject'] ?? null,
                'notes' => $validated['notes'],
                'contacted_at' => $now,
            ]);

            if ($channel->isCustomerContact()) {
                $propertyRequest->last_contacted_at = $now;
            }

            if (isset($validated['status']) && is_string($validated['status'])) {
                $propertyRequest->status = PropertyRequestStatus::from($validated['status']);
            } elseif ($channel->isCustomerContact() && $propertyRequest->status === PropertyRequestStatus::New) {
                $propertyRequest->status = PropertyRequestStatus::Contacted;
            }

            if ($request->filled('next_follow_up_at')) {
                $propertyRequest->next_follow_up_at = Carbon::parse((string) $validated['next_follow_up_at']);
            }

            if ($propertyRequest->assigned_to === null) {
                $propertyRequest->assigned_to = $actor->id;
            }

            $propertyRequest->updated_by = $actor->id;
            $propertyRequest->save();
        });

        return redirect()->back()
            ->with('success', 'Seguimiento registrado correctamente.');
    }
}
