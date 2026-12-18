<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Prequalification;
use App\Models\User;

class PrequalificationPolicy
{
    /**
     * Determine whether the user can view any prequalifications.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the prequalification.
     */
    public function view(User $user, Prequalification $prequalification): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can update or send a response for the prequalification.
     */
    public function update(User $user, Prequalification $prequalification): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can archive (soft-delete) the prequalification.
     */
    public function delete(User $user, Prequalification $prequalification): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('precalificaciones', $action);
    }
}
