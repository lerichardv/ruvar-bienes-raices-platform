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
        foreach (['property_images', 'project_images'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->string('media_type', 20)->default('image')->index()->after('disk');
                $table->string('path')->nullable()->change();
                $table->string('external_url', 2048)->nullable()->after('path');
                $table->string('thumbnail_disk', 20)->nullable()->after('external_url');
                $table->string('thumbnail_path', 2048)->nullable()->after('thumbnail_disk');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach (['property_images', 'project_images'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->dropIndex(['media_type']);
                $table->dropColumn([
                    'media_type',
                    'external_url',
                    'thumbnail_disk',
                    'thumbnail_path',
                ]);
            });
        }
    }
};
