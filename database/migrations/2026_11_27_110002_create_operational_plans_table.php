<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('operational_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();

            $table->string('academic_year', 20);
            $table->string('title', 255);
            $table->string('status', 20)->default('draft');
            $table->string('principal_name', 255)->nullable();
            $table->unsignedSmallInteger('goals_count')->default(0);
            $table->unsignedSmallInteger('programs_count')->default(0);

            $table->json('school_info')->nullable();
            $table->json('general_data')->nullable();
            $table->json('admin_staff')->nullable();
            $table->json('teachers')->nullable();
            $table->json('identity')->nullable();
            $table->json('committee')->nullable();
            $table->json('swot')->nullable();
            $table->json('goals')->nullable();

            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'academic_year'], 'idx_operational_plans_school_year');
            $table->index(['school_id', 'status'], 'idx_operational_plans_school_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('operational_plans');
    }
};
