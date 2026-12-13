<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('daily_duty_schedules')) {
            return;
        }

        Schema::create('daily_duty_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->unsignedTinyInteger('day_of_week'); // 0=Sun .. 4=Thu
            $table->string('slot_type', 30);
            $table->foreignId('teacher_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('location', 120)->nullable();
            $table->string('notes', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'day_of_week', 'slot_type', 'teacher_user_id'], 'daily_duty_unique_slot');
            $table->index(['school_id', 'day_of_week']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_duty_schedules');
    }
};
