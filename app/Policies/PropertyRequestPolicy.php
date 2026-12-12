<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PropertyRequest;
use App\Models\User;

class PropertyRequestPolicy
{
    /**
     * Determine whether the user can view any property requests.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the property request.
     */
    public function view(User $user, PropertyRequest $propertyRequest): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can update, email, or add follow-ups for the property request.
     */
    public function update(User $user, PropertyRequest $propertyRequest): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can archive (soft-delete) the property request.
     */
    public function delete(User $user, PropertyRequest $propertyRequest): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('solicitudes', $action);
    }
}
