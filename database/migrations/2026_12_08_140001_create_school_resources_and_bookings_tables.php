<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('school_resources')) {
            Schema::create('school_resources', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('type', 40)->index();
                $table->string('name');
                $table->unsignedSmallInteger('capacity')->default(30);
                $table->string('location', 120)->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('resource_bookings')) {
            Schema::create('resource_bookings', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('school_resource_id')->constrained('school_resources')->cascadeOnDelete();
                $table->foreignId('teacher_user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('classroom_id')->nullable()->constrained('school_classrooms')->nullOnDelete();
                $table->date('booking_date');
                $table->unsignedTinyInteger('day_of_week'); // 0=Sun .. 4=Thu
                $table->unsignedTinyInteger('period_number'); // 1..7
                $table->string('subject', 120);
                $table->string('lesson_topic', 255)->nullable();
                $table->string('status', 30)->default('approved')->index();
                $table->text('execution_report')->nullable();
                $table->string('room_condition', 150)->nullable();
                $table->string('rating', 40)->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->softDeletes();

                $table->index(['school_id', 'booking_date', 'period_number'], 'resource_bookings_slot_idx');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('resource_bookings');
        Schema::dropIfExists('school_resources');
    }
};
