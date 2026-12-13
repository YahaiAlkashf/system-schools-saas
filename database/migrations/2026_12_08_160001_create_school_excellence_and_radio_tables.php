<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_etec_indicators', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('domain', 40);
            $table->string('code', 30);
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('maturity_level', 30)->default('starting');
            $table->unsignedTinyInteger('score_pct')->default(60);
            $table->unsignedTinyInteger('target_pct')->default(90);
            $table->string('owner_name', 120)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'academic_year', 'domain']);
        });

        Schema::create('school_etec_evidences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('indicator_id')->constrained('school_etec_indicators')->cascadeOnDelete();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->date('evidence_date')->nullable();
            $table->string('file_path', 500)->nullable();
            $table->string('external_url', 500)->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'indicator_id']);
        });

        Schema::create('school_improvement_actions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('indicator_id')->nullable()->constrained('school_etec_indicators')->nullOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('domain', 40);
            $table->string('action_title', 220);
            $table->text('gap_description')->nullable();
            $table->string('responsible_name', 120)->nullable();
            $table->date('due_date')->nullable();
            $table->string('status', 30)->default('in_progress');
            $table->unsignedTinyInteger('progress_pct')->default(0);
            $table->string('kpi_target', 160)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'academic_year', 'domain']);
        });

        Schema::create('school_radio_broadcasts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20)->default('1447-1448');
            $table->string('title', 200);
            $table->string('theme_category', 40);
            $table->date('broadcast_date')->nullable();
            $table->string('supervisor_name', 120)->nullable();
            $table->string('classroom_name', 120)->nullable();
            $table->string('status', 30)->default('scheduled');
            $table->json('segments')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'academic_year', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_radio_broadcasts');
        Schema::dropIfExists('school_improvement_actions');
        Schema::dropIfExists('school_etec_evidences');
        Schema::dropIfExists('school_etec_indicators');
    }
};
