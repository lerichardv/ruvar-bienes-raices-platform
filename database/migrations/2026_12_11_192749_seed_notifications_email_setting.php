<?php

declare(strict_types=1);

use App\Enums\SettingType;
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
        if (! Schema::hasTable('settings')) {
            return;
        }

        $exists = DB::table('settings')
            ->where('key', 'notifications_email')
            ->exists();

        if ($exists) {
            return;
        }

        $defaultEmail = config('mail.admin.address');
        $resolvedDefault = is_string($defaultEmail) && trim($defaultEmail) !== ''
            ? trim($defaultEmail)
            : 'contacto@ruvarbienesraices.com';

        $now = now();

        DB::table('settings')->insert([
            'key' => 'notifications_email',
            'label' => 'Correo para Notificaciones',
            'description' => 'Correo electrónico donde se reciben las notificaciones de nuevas solicitudes enviadas desde el formulario del sitio web.',
            'group' => 'notificaciones',
            'type' => SettingType::String->value,
            'value' => $resolvedDefault,
            'meta' => json_encode([
                'input_type' => 'email',
                'placeholder' => 'notificaciones@ruvarbienesraices.com',
            ], JSON_THROW_ON_ERROR),
            'sort_order' => 3,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('settings')) {
            return;
        }

        DB::table('settings')->where('key', 'notifications_email')->delete();
    }
};
