<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('school_etec_indicators')) {
            Schema::table('school_etec_indicators', function (Blueprint $table) {
                if (! Schema::hasColumn('school_etec_indicators', 'cadence')) {
                    $table->string('cadence', 20)->default('monthly')->after('target_pct');
                }
                if (! Schema::hasColumn('school_etec_indicators', 'sla_status')) {
                    $table->string('sla_status', 20)->default('on_track')->after('cadence');
                }
                if (! Schema::hasColumn('school_etec_indicators', 'due_date')) {
                    $table->date('due_date')->nullable()->after('sla_status');
                }
                if (! Schema::hasColumn('school_etec_indicators', 'visit_target_date')) {
                    $table->date('visit_target_date')->nullable()->after('due_date');
                }
            });
        }

        if (! Schema::hasTable('timetable_approval_workflows')) {
            Schema::create('timetable_approval_workflows', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('academic_year', 20)->default('1447-1448');
                $table->string('term', 20)->default('term_1');
                $table->string('current_step', 40)->default('draft');
                $table->boolean('audit_passed')->default(false);
                $table->json('audit_summary')->nullable();
                $table->json('step_history')->nullable();
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->unique(['school_id', 'academic_year', 'term'], 'timetable_workflow_school_year_term_unique');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('timetable_approval_workflows');

        if (Schema::hasTable('school_etec_indicators')) {
            Schema::table('school_etec_indicators', function (Blueprint $table) {
                foreach (['visit_target_date', 'due_date', 'sla_status', 'cadence'] as $col) {
                    if (Schema::hasColumn('school_etec_indicators', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
