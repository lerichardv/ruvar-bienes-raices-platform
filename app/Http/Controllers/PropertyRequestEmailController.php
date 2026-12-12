<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\FollowUpChannel;
use App\Enums\PropertyRequestStatus;
use App\Http\Requests\PropertyRequests\SendPropertyRequestEmailRequest;
use App\Mail\PropertyRequestReplyMail;
use App\Models\PropertyRequest;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class PropertyRequestEmailController extends Controller
{
    /**
     * Send an email directly to the requesting owner and log it as a follow-up.
     */
    public function store(
        SendPropertyRequestEmailRequest $request,
        PropertyRequest $propertyRequest,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();
        $contactMap = Setting::publicContactMap();
        $replyToAddress = $contactMap['email'] ?? $actor->email;

        Mail::to($propertyRequest->email)->send(new PropertyRequestReplyMail(
            propertyRequest: $propertyRequest,
            emailSubject: (string) $validated['subject'],
            emailBody: (string) $validated['body'],
            advisorName: $actor->name,
            replyToAddress: $replyToAddress,
            contactPhone: $contactMap['phone'],
        ));

        $now = Carbon::now();

        DB::transaction(function () use ($propertyRequest, $actor, $validated, $now): void {
            $propertyRequest->followUps()->create([
                'user_id' => $actor->id,
                'channel' => FollowUpChannel::Email,
                'subject' => (string) $validated['subject'],
                'notes' => (string) $validated['body'],
                'contacted_at' => $now,
            ]);

            $propertyRequest->last_contacted_at = $now;

            if ($propertyRequest->status === PropertyRequestStatus::New) {
                $propertyRequest->status = PropertyRequestStatus::Contacted;
            }

            if ($propertyRequest->assigned_to === null) {
                $propertyRequest->assigned_to = $actor->id;
            }

            $propertyRequest->updated_by = $actor->id;
            $propertyRequest->save();
        });

        return redirect()->back()
            ->with('success', 'Correo enviado al cliente y registrado en el seguimiento.');
    }
}
