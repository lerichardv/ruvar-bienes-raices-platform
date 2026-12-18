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
                'module' => 'precalificaciones',
                'action' => 'view',
                'name' => 'Ver Precalificaciones',
                'description' => 'Permite Ver en el módulo de Precalificaciones y Clientes.',
            ],
            [
                'module' => 'precalificaciones',
                'action' => 'manage',
                'name' => 'Ver y Gestionar Precalificaciones',
                'description' => 'Permite Ver y Gestionar en el módulo de Precalificaciones y Clientes.',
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

            $permissionIds[$perm['action']] = (int) $existingId;
        }

        $roleGrants = [
            'admin' => ['view', 'manage'],
            'administrador' => ['view', 'manage'],
            'agente' => ['view', 'manage'],
            'asesor' => ['view'],
        ];

        foreach ($roleGrants as $roleSlug => $actions) {
            $roleId = DB::table('roles')->where('slug', $roleSlug)->value('id');

            if ($roleId === null) {
                continue;
            }

            foreach ($actions as $action) {
                $permissionId = $permissionIds[$action];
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
            ->where('module', 'precalificaciones')
            ->pluck('id');

        if ($ids->isNotEmpty() && Schema::hasTable('permission_role')) {
            DB::table('permission_role')->whereIn('permission_id', $ids)->delete();
        }

        DB::table('permissions')->where('module', 'precalificaciones')->delete();
    }
};
