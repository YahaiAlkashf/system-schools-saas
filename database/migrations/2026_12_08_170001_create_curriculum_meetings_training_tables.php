<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_curriculum_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('term', 30)->default('الفصل الأول');
            $table->string('education_track', 30)->default('public');
            $table->string('stage', 60)->default('المرحلة الثانوية');
            $table->string('grade_name', 80);
            $table->string('subject_name', 120);
            $table->string('teacher_name', 120)->nullable();
            $table->json('weeks')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'academic_year', 'education_track'], 'scp_school_year_track_idx');
        });

        Schema::create('school_meeting_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('title', 200);
            $table->string('committee_name', 140)->nullable();
            $table->date('meeting_date');
            $table->string('start_time', 20)->nullable();
            $table->string('meeting_link', 500)->nullable();
            $table->string('chairperson_name', 120)->nullable();
            $table->string('status', 30)->default('scheduled');
            $table->json('attendees')->nullable();
            $table->json('agenda_items')->nullable();
            $table->json('polls')->nullable();
            $table->text('summary_minutes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status']);
        });

        Schema::create('school_training_workshops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('title', 200);
            $table->string('trainer_name', 120);
            $table->string('delivery_mode', 30)->default('in_person');
            $table->date('workshop_date');
            $table->unsignedSmallInteger('hours')->default(3);
            $table->string('location_or_link', 500)->nullable();
            $table->string('status', 30)->default('upcoming');
            $table->text('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status']);
        });

        Schema::create('school_training_attendees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('workshop_id')->constrained('school_training_workshops')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('attendee_name', 120);
            $table->string('attendee_role', 80)->nullable();
            $table->boolean('attended')->default(true);
            $table->string('certificate_code', 60)->nullable();
            $table->string('badge_title', 100)->nullable();
            $table->timestamps();

            $table->index(['school_id', 'workshop_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_training_attendees');
        Schema::dropIfExists('school_training_workshops');
        Schema::dropIfExists('school_meeting_sessions');
        Schema::dropIfExists('school_curriculum_plans');
    }
};
