<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_question_bank', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('subject_name', 120);
            $table->string('grade_name', 80);
            $table->string('unit_name', 140)->nullable();
            $table->string('bloom_level', 30)->default('understanding');
            $table->string('difficulty', 20)->default('medium');
            $table->text('question_text');
            $table->json('options');
            $table->string('correct_option', 5);
            $table->unsignedTinyInteger('points')->default(1);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'subject_name'], 'sqb_school_subject_idx');
        });

        Schema::create('school_smart_exams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('exam_code', 40)->unique();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('title', 200);
            $table->string('subject_name', 120);
            $table->string('grade_name', 80);
            $table->date('exam_date')->nullable();
            $table->unsignedSmallInteger('duration_min')->default(45);
            $table->string('status', 20)->default('published');
            $table->json('question_ids');
            $table->unsignedSmallInteger('total_points')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status'], 'sse_school_status_idx');
        });

        Schema::create('school_exam_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exam_id')->constrained('school_smart_exams')->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140);
            $table->string('classroom_name', 80)->nullable();
            $table->json('answers');
            $table->decimal('score', 6, 2)->default(0);
            $table->decimal('max_score', 6, 2)->default(0);
            $table->unsignedTinyInteger('percentage')->default(0);
            $table->boolean('passed')->default(false);
            $table->foreignId('graded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'exam_id'], 'ses_school_exam_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_exam_submissions');
        Schema::dropIfExists('school_smart_exams');
        Schema::dropIfExists('school_question_bank');
    }
};
