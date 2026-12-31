<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('school_bell_schedules')) {
            Schema::table('school_bell_schedules', function (Blueprint $table) {
                if (! Schema::hasColumn('school_bell_schedules', 'whatsapp_period_alerts_enabled')) {
                    $table->boolean('whatsapp_period_alerts_enabled')->default(false);
                }
                if (! Schema::hasColumn('school_bell_schedules', 'whatsapp_alert_minutes_before')) {
                    $table->unsignedSmallInteger('whatsapp_alert_minutes_before')->default(5);
                }
            });
        }

        if (! Schema::hasTable('classroom_visits')) {
            Schema::create('classroom_visits', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('observer_user_id')->constrained('users')->cascadeOnDelete();
                $table->string('observer_role', 30)->default('principal');
                $table->foreignId('teacher_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('classroom_id')->nullable()->constrained('school_classrooms')->nullOnDelete();
                $table->date('visit_date');
                $table->unsignedTinyInteger('period_number')->default(1);
                $table->string('subject', 120)->nullable();
                $table->string('status', 25)->default('scheduled');
                $table->unsignedTinyInteger('rating_score')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->index(['school_id', 'visit_date']);
                $table->index(['school_id', 'observer_role']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('classroom_visits');

        if (Schema::hasTable('school_bell_schedules')) {
            Schema::table('school_bell_schedules', function (Blueprint $table) {
                foreach (['whatsapp_alert_minutes_before', 'whatsapp_period_alerts_enabled'] as $col) {
                    if (Schema::hasColumn('school_bell_schedules', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
