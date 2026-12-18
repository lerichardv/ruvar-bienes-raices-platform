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
        Schema::table('properties', function (Blueprint $table): void {
            $table->unsignedInteger('quantity')->nullable()->default(1)->after('project_id');
        });

        DB::table('properties')
            ->whereNull('project_id')
            ->update(['quantity' => null]);

        DB::table('properties')
            ->whereNotNull('project_id')
            ->whereNull('quantity')
            ->update(['quantity' => 1]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table): void {
            $table->dropColumn('quantity');
        });
    }
};
