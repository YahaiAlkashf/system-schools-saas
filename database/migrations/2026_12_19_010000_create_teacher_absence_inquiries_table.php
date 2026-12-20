<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teacher_absence_inquiries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('inquiry_number')->unique();
            $table->string('token', 80)->unique();
            $table->string('inquiry_type')->default('full_day_absence');
            $table->date('incident_date');
            $table->unsignedTinyInteger('period_number')->nullable();
            $table->string('subject_name')->nullable();
            $table->text('vp_initial_notes')->nullable();
            $table->string('teacher_phone')->nullable();

            $table->string('status')->default('pending_teacher');
            $table->string('whatsapp_delivery_status')->nullable();
            $table->timestamp('whatsapp_sent_at')->nullable();

            // Teacher Excuse Submission
            $table->text('teacher_excuse')->nullable();
            $table->string('attachment_path')->nullable();
            $table->longText('teacher_signature')->nullable();
            $table->timestamp('teacher_submitted_at')->nullable();
            $table->string('teacher_submitted_ip', 64)->nullable();

            // Vice Principal Recommendation & Forwarding
            $table->string('vp_decision')->nullable();
            $table->text('vp_review_notes')->nullable();
            $table->longText('vp_signature')->nullable();
            $table->timestamp('vp_forwarded_at')->nullable();

            // Principal Final Approval / Return
            $table->foreignId('principal_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('principal_decision')->nullable();
            $table->text('principal_notes')->nullable();
            $table->longText('principal_signature')->nullable();
            $table->timestamp('principal_decided_at')->nullable();

            $table->timestamps();

            $table->index(['school_id', 'status']);
            $table->index(['school_id', 'incident_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_absence_inquiries');
    }
};
