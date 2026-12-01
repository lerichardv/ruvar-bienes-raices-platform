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
        if (Schema::hasColumn('projects', 'custom_amenities')) {
            DB::table('projects')
                ->select(['id', 'amenities', 'custom_amenities'])
                ->orderBy('id')
                ->each(function (object $row): void {
                    $amenities = json_decode((string) $row->amenities, true);
                    $customAmenities = json_decode((string) $row->custom_amenities, true);

                    if (! is_array($amenities)) {
                        $amenities = [];
                    }

                    if (! is_array($customAmenities) || $customAmenities === []) {
                        return;
                    }

                    $seenLabels = [];
                    foreach ($amenities as $item) {
                        if (is_array($item) && isset($item['label'])) {
                            $seenLabels[mb_strtolower((string) $item['label'])] = true;
                        }
                    }

                    $merged = $amenities;
                    foreach ($customAmenities as $item) {
                        if (! is_array($item) || ! isset($item['label'])) {
                            continue;
                        }

                        $key = mb_strtolower((string) $item['label']);
                        if (! isset($seenLabels[$key])) {
                            $seenLabels[$key] = true;
                            $merged[] = $item;
                        }
                    }

                    DB::table('projects')
                        ->where('id', $row->id)
                        ->update(['amenities' => json_encode(array_values($merged), JSON_UNESCAPED_UNICODE)]);
                });

            Schema::table('projects', function (Blueprint $table) {
                $table->dropColumn('custom_amenities');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('projects', 'custom_amenities')) {
            Schema::table('projects', function (Blueprint $table) {
                $table->json('custom_amenities')->nullable()->after('amenities');
            });
        }
    }
};
