<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ia_plan_weeks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->unsignedTinyInteger('week_number');
            $table->string('term', 30);
            $table->string('axis', 40);
            $table->string('title', 255);
            $table->string('owner', 160)->nullable();
            $table->string('status', 30)->default('scheduled');
            $table->text('notes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'week_number']);
        });

        Schema::create('ia_scenarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('title', 255);
            $table->string('stage', 40);
            $table->text('question');
            $table->text('takeaway');
            $table->boolean('is_custom')->default(false);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('school_id');
        });

        Schema::create('ia_bulletins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->unsignedSmallInteger('sequence_no');
            $table->string('title', 255);
            $table->text('body')->nullable();
            $table->string('target_group', 30);
            $table->unsignedInteger('dispatched_count')->default(0);
            $table->timestamp('last_dispatched_at')->nullable();
            $table->timestamps();

            $table->unique(['school_id', 'sequence_no']);
        });

        Schema::create('ia_surveys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->unsignedTinyInteger('month_number');
            $table->string('month_label', 60);
            $table->string('target_group', 30);
            $table->unsignedInteger('responses_count')->default(0);
            $table->unsignedTinyInteger('satisfaction_pct')->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'month_number']);
        });

        Schema::create('ia_cases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('case_code', 30);
            $table->string('student_name', 160);
            $table->string('grade', 80)->nullable();
            $table->string('action_taken', 255);
            $table->string('status', 30)->default('open');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'case_code']);
        });

        Schema::create('ia_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_name', 160);
            $table->string('actor_role', 60);
            $table->string('action_type', 40);
            $table->text('details');
            $table->timestamps();

            $table->index(['school_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ia_audit_logs');
        Schema::dropIfExists('ia_cases');
        Schema::dropIfExists('ia_surveys');
        Schema::dropIfExists('ia_bulletins');
        Schema::dropIfExists('ia_scenarios');
        Schema::dropIfExists('ia_plan_weeks');
    }
};
