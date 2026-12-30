<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('parent_student_links')) {
            Schema::create('parent_student_links', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('parent_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                $table->string('relationship', 40)->default('ولي أمر');
                $table->timestamps();

                $table->unique(['parent_user_id', 'student_id'], 'parent_student_unique');
                $table->index(['school_id', 'parent_user_id']);
            });
        }

        if (! Schema::hasTable('parent_leave_requests')) {
            Schema::create('parent_leave_requests', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('parent_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                $table->date('leave_date');
                $table->string('pickup_time', 20)->nullable();
                $table->text('reason');
                $table->string('status', 20)->default('pending');
                $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->text('review_notes')->nullable();
                $table->timestamps();

                $table->index(['school_id', 'status']);
                $table->index(['parent_user_id', 'leave_date']);
            });
        }

        if (! Schema::hasTable('parent_school_messages')) {
            Schema::create('parent_school_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('parent_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
                $table->string('subject', 180);
                $table->text('body');
                $table->text('reply_body')->nullable();
                $table->foreignId('replied_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('replied_at')->nullable();
                $table->string('status', 20)->default('open');
                $table->timestamps();

                $table->index(['school_id', 'status']);
                $table->index(['parent_user_id', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_school_messages');
        Schema::dropIfExists('parent_leave_requests');
        Schema::dropIfExists('parent_student_links');
    }
};
