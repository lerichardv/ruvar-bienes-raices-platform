<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('permissions') || ! Schema::hasTable('roles') || ! Schema::hasTable('permission_role')) {
            return;
        }

        $now = now();

        $permissionsToEnsure = [
            [
                'module' => 'articulos',
                'action' => 'view',
                'name' => 'Ver Artículos',
                'description' => 'Permite Ver en el módulo de Artículos.',
            ],
            [
                'module' => 'articulos',
                'action' => 'manage',
                'name' => 'Ver y Gestionar Artículos',
                'description' => 'Permite Ver y Gestionar en el módulo de Artículos.',
            ],
            [
                'module' => 'autores',
                'action' => 'view',
                'name' => 'Ver Autores',
                'description' => 'Permite Ver en el módulo de Autores del Blog.',
            ],
            [
                'module' => 'autores',
                'action' => 'manage',
                'name' => 'Ver y Gestionar Autores',
                'description' => 'Permite Ver y Gestionar en el módulo de Autores del Blog.',
            ],
            [
                'module' => 'comentarios',
                'action' => 'view',
                'name' => 'Ver Comentarios',
                'description' => 'Permite Ver en el módulo de Comentarios del Blog.',
            ],
            [
                'module' => 'comentarios',
                'action' => 'manage',
                'name' => 'Ver y Gestionar Comentarios',
                'description' => 'Permite Ver y Gestionar (moderar) Comentarios del Blog.',
            ],
        ];

        $permissionIds = [];

        foreach ($permissionsToEnsure as $perm) {
            $existingId = DB::table('permissions')
                ->where('module', $perm['module'])
                ->where('action', $perm['action'])
                ->value('id');

            if ($existingId === null) {
                $existingId = DB::table('permissions')->insertGetId([
                    'module' => $perm['module'],
                    'action' => $perm['action'],
                    'name' => $perm['name'],
                    'description' => $perm['description'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            $permissionIds["{$perm['module']}.{$perm['action']}"] = (int) $existingId;
        }

        // Ensure "Editor de Artículos" role exists with only articulos permissions
        $editorArticulosRoleId = DB::table('roles')->where('slug', 'editor-articulos')->value('id');
        if ($editorArticulosRoleId === null) {
            $editorArticulosRoleId = DB::table('roles')->insertGetId([
                'name' => 'Editor de Artículos',
                'slug' => 'editor-articulos',
                'description' => 'Acceso exclusivo para crear artículos y editar sus propias publicaciones del blog.',
                'color' => '#0ea5e9',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        $roleGrants = [
            'admin' => array_keys($permissionIds),
            'administrador' => array_keys($permissionIds),
            'editor-articulos' => ['articulos.view', 'articulos.manage'],
        ];

        foreach ($roleGrants as $roleSlug => $keys) {
            $roleId = DB::table('roles')->where('slug', $roleSlug)->value('id');

            if ($roleId === null) {
                continue;
            }

            foreach ($keys as $key) {
                $permissionId = $permissionIds[$key];
                $exists = DB::table('permission_role')
                    ->where('role_id', $roleId)
                    ->where('permission_id', $permissionId)
                    ->exists();

                if (! $exists) {
                    DB::table('permission_role')->insert([
                        'role_id' => $roleId,
                        'permission_id' => $permissionId,
                    ]);
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('permissions')) {
            return;
        }

        $ids = DB::table('permissions')
            ->whereIn('module', ['autores', 'comentarios'])
            ->pluck('id');

        if ($ids->isNotEmpty() && Schema::hasTable('permission_role')) {
            DB::table('permission_role')->whereIn('permission_id', $ids)->delete();
        }

        DB::table('permissions')->whereIn('module', ['autores', 'comentarios'])->delete();
    }
};
