<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    /**
     * Determine whether the user can view any projects.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the project.
     */
    public function view(User $user, Project $project): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can create projects.
     */
    public function create(User $user): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can update the project.
     */
    public function update(User $user, Project $project): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can archive (soft-delete) the project.
     */
    public function delete(User $user, Project $project): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can restore an archived project.
     */
    public function restore(User $user, Project $project): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can permanently delete an archived project.
     */
    public function forceDelete(User $user, Project $project): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('proyectos', $action);
    }
}
