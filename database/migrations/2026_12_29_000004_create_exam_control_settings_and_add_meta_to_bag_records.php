<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('school_bag_records') && ! Schema::hasColumn('school_bag_records', 'meta')) {
            Schema::table('school_bag_records', function (Blueprint $table) {
                $table->json('meta')->nullable()->after('rows');
            });
        }

        Schema::create('exam_control_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->unique()->constrained('schools')->cascadeOnDelete();
            $table->string('academic_year', 40)->default('1448هـ');
            $table->string('term', 20)->default('first');
            $table->string('committee_chair', 160)->nullable();
            $table->string('control_head', 160)->nullable();
            $table->unsignedInteger('total_students')->default(0);
            $table->unsignedInteger('total_halls')->default(0);
            $table->unsignedInteger('total_proctors')->default(0);
            $table->date('exams_start_date')->nullable();
            $table->date('exams_end_date')->nullable();
            $table->string('import_source', 20)->default('manual');
            $table->json('imported_roster')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_control_settings');
        if (Schema::hasTable('school_bag_records') && Schema::hasColumn('school_bag_records', 'meta')) {
            Schema::table('school_bag_records', function (Blueprint $table) {
                $table->dropColumn('meta');
            });
        }
    }
};
