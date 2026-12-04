<?php

declare(strict_types=1);

use App\Enums\SlideActionType;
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
        Schema::table('slides', function (Blueprint $table): void {
            $table->string('button_action_type')
                ->default(SlideActionType::Custom->value)
                ->after('button_label');
            $table->foreignId('button_property_id')
                ->nullable()
                ->after('button_action')
                ->constrained('properties')
                ->nullOnDelete();
            $table->foreignId('button_project_id')
                ->nullable()
                ->after('button_property_id')
                ->constrained('projects')
                ->nullOnDelete();
            $table->text('button_whatsapp_message')
                ->nullable()
                ->after('button_project_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('slides', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('button_property_id');
            $table->dropConstrainedForeignId('button_project_id');
            $table->dropColumn([
                'button_action_type',
                'button_whatsapp_message',
            ]);
        });
    }
};
