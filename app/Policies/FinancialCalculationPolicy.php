<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\FinancialCalculation;
use App\Models\User;

class FinancialCalculationPolicy
{
    /**
     * Determine whether the user can view calculation history.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can delete a calculation record.
     */
    public function delete(User $user, FinancialCalculation $financialCalculation): bool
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
