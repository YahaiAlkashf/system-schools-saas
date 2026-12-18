<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qudurat_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->nullable()->constrained('schools')->cascadeOnDelete();
            $table->string('track', 40);
            $table->string('difficulty', 20)->default('medium');
            $table->text('question_text');
            $table->json('options');
            $table->unsignedTinyInteger('correct_index');
            $table->text('explanation')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'track'], 'qq_school_track_idx');
        });

        Schema::create('qudurat_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('track', 40);
            $table->unsignedSmallInteger('total_questions');
            $table->unsignedSmallInteger('correct_answers');
            $table->unsignedTinyInteger('score_percentage');
            $table->unsignedInteger('duration_seconds')->default(0);
            $table->json('answers')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['school_id', 'user_id'], 'qa_school_user_idx');
            $table->index(['school_id', 'track'], 'qa_school_track_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qudurat_attempts');
        Schema::dropIfExists('qudurat_questions');
    }
};
