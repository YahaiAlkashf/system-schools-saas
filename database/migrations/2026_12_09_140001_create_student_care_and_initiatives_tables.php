<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_volunteer_hours', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140);
            $table->string('classroom_name', 80)->nullable();
            $table->string('activity_title', 200);
            $table->string('organization_name', 140)->nullable();
            $table->unsignedSmallInteger('hours')->default(2);
            $table->date('activity_date');
            $table->string('certificate_code', 60)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'student_name'], 'svh_school_student_idx');
        });

        Schema::create('student_health_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140);
            $table->string('classroom_name', 80)->nullable();
            $table->string('condition_name', 160);
            $table->string('severity', 20)->default('moderate');
            $table->text('emergency_protocol')->nullable();
            $table->string('emergency_phone', 30)->nullable();
            $table->date('last_visit_date')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'severity'], 'shr_school_sev_idx');
        });

        Schema::create('student_iep_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140);
            $table->string('classroom_name', 80)->nullable();
            $table->string('support_category', 140);
            $table->text('individual_goals');
            $table->text('accommodations')->nullable();
            $table->string('specialist_name', 120)->nullable();
            $table->unsignedTinyInteger('progress_pct')->default(0);
            $table->string('status', 30)->default('active');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status'], 'sip_school_status_idx');
        });

        Schema::create('school_vision_initiatives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('pillar', 100);
            $table->string('title', 200);
            $table->string('owner_name', 120)->nullable();
            $table->unsignedTinyInteger('progress_pct')->default(0);
            $table->string('status', 30)->default('active');
            $table->text('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status'], 'svi_school_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_vision_initiatives');
        Schema::dropIfExists('student_iep_plans');
        Schema::dropIfExists('student_health_records');
        Schema::dropIfExists('student_volunteer_hours');
    }
};
