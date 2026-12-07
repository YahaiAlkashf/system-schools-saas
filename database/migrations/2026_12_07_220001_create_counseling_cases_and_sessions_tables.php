<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('counseling_cases')) {
            Schema::create('counseling_cases', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
                $table->foreignId('counselor_id')->constrained('users')->cascadeOnDelete();
                $table->string('case_number', 40)->index();
                $table->string('student_name');
                $table->string('grade')->nullable();
                $table->string('classroom')->nullable();
                $table->string('category', 40)->index();
                $table->string('severity', 20)->default('medium')->index();
                $table->string('status', 30)->default('open')->index();
                $table->string('referral_source', 100)->nullable();
                $table->text('summary');
                $table->text('intervention_plan')->nullable();
                $table->text('outcome_notes')->nullable();
                $table->date('opened_at');
                $table->date('closed_at')->nullable();
                $table->timestamps();
                $table->softDeletes();

                $table->index(['school_id', 'status']);
            });
        }

        if (! Schema::hasTable('counseling_sessions')) {
            Schema::create('counseling_sessions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('counseling_case_id')->constrained('counseling_cases')->cascadeOnDelete();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('counselor_id')->constrained('users')->cascadeOnDelete();
                $table->date('session_date');
                $table->string('session_type', 40)->default('individual');
                $table->text('notes');
                $table->text('recommendations')->nullable();
                $table->date('next_session_date')->nullable();
                $table->timestamps();

                $table->index(['counseling_case_id', 'session_date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('counseling_sessions');
        Schema::dropIfExists('counseling_cases');
    }
};
