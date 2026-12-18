<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Article;
use App\Models\User;

class ArticlePolicy
{
    /**
     * Determine whether the user can view articles in the dashboard.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasModulePermission($user, 'view');
    }

    /**
     * Determine whether the user can create articles.
     */
    public function create(User $user): bool
    {
        return $this->hasModulePermission($user, 'manage');
    }

    /**
     * Determine whether the user can update or toggle status on the article.
     * "Editor de Artículos" can only edit their own articles.
     */
    public function update(User $user, Article $article): bool
    {
        if (! $this->hasModulePermission($user, 'manage')) {
            return false;
        }

        if ($this->isRestrictedEditor($user)) {
            return $article->author_id === $user->id;
        }

        return true;
    }

    /**
     * Determine whether the user can archive (soft-delete) the article.
     */
    public function delete(User $user, Article $article): bool
    {
        return $this->update($user, $article);
    }

    /**
     * Determine whether the user can restore an archived article.
     */
    public function restore(User $user, Article $article): bool
    {
        return $this->update($user, $article);
    }

    /**
     * Determine whether the user can permanently delete an archived article.
     */
    public function forceDelete(User $user, Article $article): bool
    {
        return $this->update($user, $article);
    }

    /**
     * Check if the user is a scoped blog editor (only allowed to manage own posts).
     */
    private function isRestrictedEditor(User $user): bool
    {
        if ($user->isAdmin()) {
            return false;
        }

        return $user->hasRole('editor-articulos') || $user->hasRole('editor');
    }

    /**
     * Ensure role permissions are loaded and evaluate module access.
     */
    private function hasModulePermission(User $user, string $action): bool
    {
        $user->loadMissing('role.permissions');

        return $user->hasPermission('articulos', $action);
    }
}
