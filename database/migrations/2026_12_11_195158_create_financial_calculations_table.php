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
        Schema::create('financial_calculations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->nullable()->constrained('properties')->nullOnDelete();
            $table->string('property_name_snapshot')->nullable();
            $table->foreignId('bank_id')->nullable()->constrained('banks')->nullOnDelete();
            $table->string('bank_name_snapshot')->nullable();
            $table->boolean('is_custom_rate')->default(false)->index();
            $table->string('currency', 3)->default('USD')->index();
            $table->decimal('property_price', 14, 2);
            $table->decimal('down_payment_percent', 5, 2);
            $table->decimal('down_payment_amount', 14, 2);
            $table->decimal('loan_amount', 14, 2);
            $table->decimal('annual_interest_rate', 6, 3);
            $table->unsignedSmallInteger('term_years');
            $table->decimal('monthly_payment', 14, 2);
            $table->decimal('total_payment', 14, 2);
            $table->decimal('total_interest', 14, 2);
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('session_id', 120)->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('financial_calculations');
    }
};
