<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    /**
     * Determine whether the user can view any properties.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the property.
     */
    public function view(User $user, Property $property): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can create properties.
     */
    public function create(User $user): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can update the property.
     */
    public function update(User $user, Property $property): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can archive (soft-delete) the property.
     */
    public function delete(User $user, Property $property): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can restore an archived property.
     */
    public function restore(User $user, Property $property): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can permanently delete an archived property.
     */
    public function forceDelete(User $user, Property $property): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('propiedades', $action);
    }
}
