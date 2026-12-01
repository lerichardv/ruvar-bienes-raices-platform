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
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('listing_type', 20)->index();
            $table->decimal('price', 14, 2);
            $table->string('currency', 3)->default('USD');
            $table->decimal('area_v2', 12, 2);
            $table->decimal('area_m2', 12, 2);
            $table->decimal('construction_area_m2', 10, 2)->nullable();
            $table->unsignedSmallInteger('bedrooms')->default(0);
            $table->decimal('bathrooms', 4, 1)->default(1.0);
            $table->unsignedSmallInteger('floors')->default(1);
            $table->unsignedSmallInteger('garage_capacity')->default(0);
            $table->json('amenities');
            $table->json('rental_rules')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
