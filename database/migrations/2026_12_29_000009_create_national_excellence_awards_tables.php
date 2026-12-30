<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('award_submissions')) {
            Schema::create('award_submissions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('submitted_by')->constrained('users')->cascadeOnDelete();
                $table->string('academic_year', 20)->default('1447-1448');
                $table->string('track', 50);
                $table->string('blind_code', 40)->unique();
                $table->string('applicant_name', 180);
                $table->string('title', 240);
                $table->text('summary');
                $table->json('evidence_links')->nullable();
                $table->string('status', 35)->default('submitted');
                $table->decimal('final_score', 5, 2)->nullable();
                $table->decimal('discrepancy_delta', 5, 2)->nullable();
                $table->string('approval_decision_code', 40)->nullable();
                $table->timestamp('approved_at')->nullable();
                $table->timestamps();

                $table->index(['school_id', 'track']);
                $table->index(['status', 'academic_year']);
            });
        }

        if (! Schema::hasTable('award_judge_assignments')) {
            Schema::create('award_judge_assignments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('submission_id')->constrained('award_submissions')->cascadeOnDelete();
                $table->foreignId('judge_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
                $table->boolean('is_completed')->default(false);
                $table->timestamps();

                $table->unique(['submission_id', 'judge_user_id'], 'award_assignment_sub_judge_unique');
            });
        }

        if (! Schema::hasTable('award_evaluations')) {
            Schema::create('award_evaluations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('submission_id')->constrained('award_submissions')->cascadeOnDelete();
                $table->foreignId('judge_user_id')->constrained('users')->cascadeOnDelete();
                $table->string('form_code', 20)->default('MID-J05');
                $table->json('criteria_scores');
                $table->decimal('total_score', 5, 2);
                $table->text('strengths')->nullable();
                $table->text('recommendations')->nullable();
                $table->timestamps();

                $table->unique(['submission_id', 'judge_user_id'], 'award_eval_sub_judge_unique');
            });
        }

        if (! Schema::hasTable('award_appeals')) {
            Schema::create('award_appeals', function (Blueprint $table) {
                $table->id();
                $table->foreignId('submission_id')->constrained('award_submissions')->cascadeOnDelete();
                $table->foreignId('submitted_by')->constrained('users')->cascadeOnDelete();
                $table->string('form_code', 20)->default('MID-J11');
                $table->text('reason');
                $table->string('status', 30)->default('submitted');
                $table->text('decision_notes')->nullable();
                $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('award_appeals');
        Schema::dropIfExists('award_evaluations');
        Schema::dropIfExists('award_judge_assignments');
        Schema::dropIfExists('award_submissions');
    }
};
