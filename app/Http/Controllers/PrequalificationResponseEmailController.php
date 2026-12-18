<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\PrequalificationStatus;
use App\Http\Requests\Prequalifications\SendPrequalificationResponseRequest;
use App\Mail\PrequalificationResponseMail;
use App\Models\Prequalification;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;

class PrequalificationResponseEmailController extends Controller
{
    /**
     * Save the admin response and send it via email to the customer.
     */
    public function store(
        SendPrequalificationResponseRequest $request,
        Prequalification $prequalification,
    ): RedirectResponse {
        Gate::authorize('update', $prequalification);

        /** @var User $actor */
        $actor = $request->user();
        $validated = $request->validated();

        $prequalification->load(['customer', 'property', 'project']);

        $responseBody = trim((string) $validated['admin_response']);
        $nextStatus = PrequalificationStatus::from((string) $validated['status']);

        $prequalification->status = $nextStatus;
        $prequalification->admin_response = $responseBody;
        $prequalification->responded_at = Carbon::now();
        $prequalification->responded_by = $actor->id;

        if ($prequalification->assigned_to === null) {
            $prequalification->assigned_to = $actor->id;
        }

        $prequalification->save();

        $contactMap = Setting::publicContactMap();
        $replyToAddress = $contactMap['email'] ?? $actor->email;

        Mail::to($prequalification->customer->email)->send(new PrequalificationResponseMail(
            prequalification: $prequalification,
            responseBody: $responseBody,
            advisorName: $actor->name,
            replyToAddress: $replyToAddress,
            contactPhone: $contactMap['phone'] ?? null,
        ));

        return redirect()->back()
            ->with('success', 'Respuesta guardada y enviada por correo electrónico al cliente.');
    }
}
