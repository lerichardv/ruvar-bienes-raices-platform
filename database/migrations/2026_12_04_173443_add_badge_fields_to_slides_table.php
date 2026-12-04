<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('slides', function (Blueprint $table) {
            $table->string('badge_text', 80)->nullable()->after('slider_id');
            $table->string('badge_icon', 80)->nullable()->after('badge_text');
        });

        DB::table('slides')
            ->whereNull('badge_text')
            ->update(['badge_text' => 'RUVAR Bienes Raíces']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('slides', function (Blueprint $table) {
            $table->dropColumn(['badge_text', 'badge_icon']);
        });
    }
};
