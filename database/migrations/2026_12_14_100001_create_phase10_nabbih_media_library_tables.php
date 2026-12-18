<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_early_warnings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140);
            $table->string('classroom_name', 80)->nullable();
            $table->string('parent_phone', 30)->nullable();
            $table->string('category', 30)->default('absence_late');
            $table->string('risk_level', 20)->default('medium');
            $table->string('status', 30)->default('open');
            $table->text('indicator_details');
            $table->text('intervention_plan')->nullable();
            $table->timestamp('parent_notified_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status', 'risk_level'], 'sew_school_status_risk_idx');
        });

        Schema::create('school_media_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('title', 200);
            $table->string('category', 80)->default('أخبار وفعاليات');
            $table->string('channel', 80)->nullable();
            $table->date('publish_date');
            $table->string('status', 20)->default('published');
            $table->text('content');
            $table->string('media_link', 500)->nullable();
            $table->string('coordinator_name', 120)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status'], 'smp_school_status_idx');
        });

        Schema::create('school_digital_resources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('title', 200);
            $table->string('resource_type', 30)->default('book');
            $table->string('subject_name', 120);
            $table->string('grade_name', 80)->nullable();
            $table->text('description')->nullable();
            $table->string('file_path', 500)->nullable();
            $table->string('external_url', 500)->nullable();
            $table->unsignedInteger('downloads_count')->default(0);
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'subject_name'], 'sdr_school_subject_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_digital_resources');
        Schema::dropIfExists('school_media_posts');
        Schema::dropIfExists('school_early_warnings');
    }
};
