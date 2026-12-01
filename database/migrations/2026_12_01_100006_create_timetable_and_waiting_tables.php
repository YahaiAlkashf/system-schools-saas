<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_classrooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('grade', 80)->nullable();
            $table->unsignedTinyInteger('periods_per_day')->default(7);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['school_id', 'name'], 'uq_school_classrooms_name');
        });

        Schema::create('timetable_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('school_classrooms')->cascadeOnDelete();
            $table->foreignId('teacher_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedTinyInteger('day_of_week'); // 0=Sunday .. 4=Thursday
            $table->unsignedTinyInteger('period_number'); // 1..8
            $table->string('subject', 120);
            $table->string('room', 60)->nullable();
            $table->timestamps();

            $table->unique(
                ['school_id', 'classroom_id', 'day_of_week', 'period_number'],
                'uq_timetable_classroom_slot'
            );
            $table->unique(
                ['school_id', 'teacher_user_id', 'day_of_week', 'period_number'],
                'uq_timetable_teacher_slot'
            );
            $table->index(['school_id', 'day_of_week', 'period_number'], 'idx_timetable_school_slot');
        });

        Schema::create('waiting_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->date('waiting_date');
            $table->unsignedTinyInteger('day_of_week');
            $table->unsignedTinyInteger('period_number');
            $table->foreignId('classroom_id')->constrained('school_classrooms')->cascadeOnDelete();
            $table->foreignId('absent_teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('substitute_teacher_id')->constrained('users')->cascadeOnDelete();
            $table->string('subject', 120)->nullable();
            $table->string('notes', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'waiting_date'], 'idx_waiting_school_date');
            $table->index(['school_id', 'substitute_teacher_id', 'waiting_date'], 'idx_waiting_sub_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('waiting_assignments');
        Schema::dropIfExists('timetable_entries');
        Schema::dropIfExists('school_classrooms');
    }
};
