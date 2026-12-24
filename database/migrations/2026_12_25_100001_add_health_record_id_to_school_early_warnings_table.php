<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_early_warnings', function (Blueprint $table) {
            $table->foreignId('health_record_id')
                ->nullable()
                ->after('student_id')
                ->constrained('student_health_records')
                ->nullOnDelete();

            $table->index(['school_id', 'health_record_id'], 'sew_school_health_idx');
        });
    }

    public function down(): void
    {
        Schema::table('school_early_warnings', function (Blueprint $table) {
            $table->dropIndex('sew_school_health_idx');
            $table->dropConstrainedForeignId('health_record_id');
        });
    }
};
