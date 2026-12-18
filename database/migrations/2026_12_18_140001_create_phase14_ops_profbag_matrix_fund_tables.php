<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_daily_operation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->date('log_date');
            $table->string('stage_name', 80);
            $table->unsignedInteger('present_count')->default(0);
            $table->unsignedInteger('absent_count')->default(0);
            $table->unsignedInteger('late_count')->default(0);
            $table->unsignedInteger('discipline_incidents')->default(0);
            $table->string('status', 30)->default('normal');
            $table->boolean('escalated_to_principal')->default(false);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'log_date'], 'sdol_school_date_idx');
        });

        Schema::create('school_professional_bag_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('section', 40);
            $table->string('target_person_name', 160)->nullable();
            $table->string('title', 200);
            $table->string('status', 40)->default('in_progress');
            $table->date('due_date')->nullable();
            $table->unsignedTinyInteger('completion_pct')->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'section'], 'spbi_school_sec_idx');
        });

        Schema::create('school_innovative_kpis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('code', 10);
            $table->string('title', 200);
            $table->string('category', 80)->default('تشغيلي');
            $table->unsignedTinyInteger('score_pct')->default(75);
            $table->unsignedTinyInteger('target_pct')->default(95);
            $table->string('toolkit_key', 60)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'code'], 'sik_school_code_unique');
        });

        Schema::create('school_fund_axes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->unsignedTinyInteger('axis_number');
            $table->string('title', 200);
            $table->decimal('allocated_amount', 12, 2)->default(0);
            $table->decimal('spent_amount', 12, 2)->default(0);
            $table->string('committee_decision', 200)->nullable();
            $table->boolean('is_approved')->default(false);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'axis_number'], 'sfa_school_axis_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_fund_axes');
        Schema::dropIfExists('school_innovative_kpis');
        Schema::dropIfExists('school_professional_bag_items');
        Schema::dropIfExists('school_daily_operation_logs');
    }
};
