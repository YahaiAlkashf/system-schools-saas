<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('school_bell_schedules')) {
            return;
        }

        Schema::create('school_bell_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->unique()->constrained('schools')->cascadeOnDelete();
            $table->string('season', 20)->default('summer');
            $table->string('assembly_time', 10)->default('06:45');
            $table->string('first_period_time', 10)->default('07:00');
            $table->unsignedTinyInteger('period_minutes')->default(45);
            $table->unsignedTinyInteger('break_after_period')->default(3);
            $table->unsignedTinyInteger('break_minutes')->default(25);
            $table->unsignedTinyInteger('periods_per_day')->default(7);
            $table->json('periods_json')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_bell_schedules');
    }
};
