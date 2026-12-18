<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->string('short_description', 320)->nullable()->after('city');
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->string('short_description', 320)->nullable()->after('city');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn('short_description');
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('short_description');
        });
    }
};
