<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * سجل غياب وتأخر المعلمين، وهو الأساس الذي يبني عليه وكيل المدرسة اقتراحات حصص الانتظار.
     */
    public function up(): void
    {
        Schema::create('teacher_absences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('teacher_user_id')->constrained('users')->cascadeOnDelete();
            $table->date('absence_date');
            $table->unsignedTinyInteger('day_of_week'); // 0=Sunday .. 4=Thursday
            $table->string('type', 20); // absence | lateness
            $table->unsignedTinyInteger('period_number')->default(0); // 0 = اليوم الدراسي كامل
            $table->string('reason', 120)->nullable();
            $table->string('notes', 255)->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(
                ['school_id', 'teacher_user_id', 'absence_date', 'type', 'period_number'],
                'uq_teacher_absences_slot'
            );
            $table->index(['school_id', 'absence_date'], 'idx_teacher_absences_school_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_absences');
    }
};
