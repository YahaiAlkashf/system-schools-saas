<?php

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
        Schema::create('assignment_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->foreignId('assignee_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('template_key', 100);
            $table->string('status', 20)->default('draft');
            $table->string('assignee_name', 255)->nullable();
            $table->string('national_id', 20)->nullable();
            $table->string('issue_day', 50)->nullable();
            $table->string('issue_date', 50)->nullable();
            $table->string('academic_year', 50)->nullable();
            $table->string('duration', 100)->nullable();
            $table->string('region_name', 255)->nullable();
            $table->string('school_name', 255)->nullable();
            $table->string('principal_name', 255)->nullable();
            $table->json('payload')->nullable();
            $table->timestamp('issued_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'template_key'], 'idx_assignment_records_school_template');
            $table->index(['school_id', 'status'], 'idx_assignment_records_school_status');
            $table->index('national_id', 'idx_assignment_records_national_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assignment_records');
    }
};
