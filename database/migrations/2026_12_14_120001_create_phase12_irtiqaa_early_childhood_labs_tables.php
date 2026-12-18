<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('irtiqaa_progress_cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 180);
            $table->string('classroom_name', 120)->nullable();
            $table->string('parent_phone', 30)->nullable();
            $table->string('period_label', 120);
            $table->unsignedTinyInteger('academic_rating')->default(4);
            $table->unsignedTinyInteger('behavior_rating')->default(5);
            $table->unsignedTinyInteger('attendance_rating')->default(5);
            $table->text('strengths')->nullable();
            $table->text('improvement_areas')->nullable();
            $table->text('family_advice')->nullable();
            $table->string('share_token', 64)->unique();
            $table->timestamp('whatsapp_sent_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'created_at'], 'ipc_school_created_idx');
        });

        Schema::create('early_childhood_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('child_name', 180)->nullable();
            $table->string('age_group', 40)->default('4-5 سنوات');
            $table->string('domain', 40);
            $table->string('activity_title', 200);
            $table->string('mastery_level', 30)->default('developing');
            $table->text('sensory_tools')->nullable();
            $table->text('teacher_notes')->nullable();
            $table->date('activity_date');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'domain'], 'eca_school_domain_idx');
        });

        Schema::create('specialized_lab_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('track', 40);
            $table->string('title', 200);
            $table->string('level_badge', 60)->nullable();
            $table->string('target_grade', 100)->nullable();
            $table->text('objective');
            $table->text('procedure_steps')->nullable();
            $table->string('resource_link', 500)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'track'], 'slm_school_track_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('specialized_lab_modules');
        Schema::dropIfExists('early_childhood_activities');
        Schema::dropIfExists('irtiqaa_progress_cards');
    }
};
