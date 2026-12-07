<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('student_intake_forms')) {
            return;
        }

        Schema::create('student_intake_forms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('token', 64)->unique();
            $table->string('status', 30)->default('pending_parent')->index();
            $table->string('student_name');
            $table->string('grade')->nullable();
            $table->string('classroom')->nullable();
            $table->string('guardian_name')->nullable();
            $table->string('parent_phone', 40)->nullable();
            $table->json('payload')->nullable();
            $table->json('counselor_notes')->nullable();
            $table->longText('parent_signature')->nullable();
            $table->longText('counselor_signature')->nullable();
            $table->boolean('synced_to_student')->default(false);
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_intake_forms');
    }
};
