<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Bank;
use App\Models\User;

class BankPolicy
{
    /**
     * Determine whether the user can view any banks.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the bank.
     */
    public function view(User $user, Bank $bank): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can create banks.
     */
    public function create(User $user): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can update the bank.
     */
    public function update(User $user, Bank $bank): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can archive (soft-delete) the bank.
     */
    public function delete(User $user, Bank $bank): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('calculadora', $action);
    }
}
