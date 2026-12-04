<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Setting;
use App\Models\User;

class SettingPolicy
{
    /**
     * Determine whether the user can view platform settings.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view a specific setting.
     */
    public function view(User $user, Setting $setting): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can update a setting's value.
     */
    public function update(User $user, Setting $setting): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('configuracion', $action);
    }
}
