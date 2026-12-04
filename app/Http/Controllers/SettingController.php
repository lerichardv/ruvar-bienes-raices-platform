<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Settings\UpdateSettingValueAction;
use App\Http\Requests\Settings\UpdateSettingRequest;
use App\Models\Setting;
use App\Models\User;
use App\Support\SettingPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    /**
     * Display the platform configuration screen populated from the settings table.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Setting::class);

        $settings = Setting::query()
            ->orderBy('group')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Setting $setting): array => SettingPresenter::toArray($setting))
            ->values()
            ->all();

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/configuration/index', [
            'settings' => $settings,
            'can' => [
                'manage' => $user?->hasPermission('configuracion', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Update the value of a seeder-defined setting according to its immutable type.
     */
    public function update(
        UpdateSettingRequest $request,
        Setting $setting,
        UpdateSettingValueAction $action,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();

        $action->execute(
            setting: $setting,
            validated: $request->validated(),
            uploadedFile: $request->file('file'),
            actor: $actor,
        );

        return redirect()->route('configuration.index')
            ->with('success', "Configuración «{$setting->label}» actualizada correctamente.");
    }
}
