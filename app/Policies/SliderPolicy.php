<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Slider;
use App\Models\User;

class SliderPolicy
{
    /**
     * Determine whether the user can view any sliders.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can view the slider.
     */
    public function view(User $user, Slider $slider): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can create sliders.
     */
    public function create(User $user): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can update the slider and its slides.
     */
    public function update(User $user, Slider $slider): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can delete the slider.
     */
    public function delete(User $user, Slider $slider): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('sliders', $action);
    }
}
