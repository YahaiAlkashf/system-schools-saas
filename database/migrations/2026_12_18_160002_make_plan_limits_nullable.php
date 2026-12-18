<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscription_plans', function (Blueprint $table) {
            $table->unsignedInteger('max_students')->nullable()->change();
            $table->unsignedInteger('ai_monthly_limit')->nullable()->change();
        });
    }

    public function down(): void
    {
        // Keep nullable for safety
    }
};
