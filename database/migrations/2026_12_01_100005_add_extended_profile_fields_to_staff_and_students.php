<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('national_id', 20)->nullable()->after('name');
            $table->date('birth_date')->nullable()->after('national_id');
            $table->string('nationality', 60)->nullable()->after('birth_date');
            $table->string('grade', 60)->nullable()->after('academic_year');
            $table->string('guardian_name')->nullable()->after('parent_phone');
            $table->string('guardian_relation', 50)->nullable()->after('guardian_name');
            $table->string('emergency_phone', 30)->nullable()->after('guardian_relation');
            $table->string('health_status', 120)->nullable()->after('emergency_phone');
            $table->text('chronic_diseases')->nullable()->after('health_status');
            $table->string('transport_type', 60)->nullable()->after('chronic_diseases');
            $table->string('address')->nullable()->after('transport_type');
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->string('job_number', 30)->nullable()->after('national_id');
            $table->string('qualification', 80)->nullable()->after('specialty');
            $table->string('rank_level', 60)->nullable()->after('job_title');
            $table->unsignedTinyInteger('weekly_quota')->nullable()->after('professional_license');
            $table->string('hire_date', 30)->nullable()->after('weekly_quota');
        });

        Schema::table('vice_principals', function (Blueprint $table) {
            $table->string('national_id', 20)->nullable()->after('school_id');
            $table->string('vp_track', 40)->default('general')->after('national_id');
            $table->string('job_number', 30)->nullable()->after('vp_track');
            $table->string('qualification', 80)->nullable()->after('job_number');
            $table->string('specialty', 100)->nullable()->after('qualification');
            $table->string('hire_date', 30)->nullable()->after('specialty');
        });

        Schema::table('counselors', function (Blueprint $table) {
            $table->string('national_id', 20)->nullable()->after('school_id');
            $table->string('job_number', 30)->nullable()->after('national_id');
            $table->string('qualification', 80)->nullable()->after('job_number');
            $table->string('specialty', 100)->nullable()->after('qualification');
            $table->string('assigned_grades', 120)->nullable()->after('specialty');
            $table->string('hire_date', 30)->nullable()->after('assigned_grades');
        });

        Schema::table('administrative_staff', function (Blueprint $table) {
            $table->string('national_id', 20)->nullable()->after('school_id');
            $table->string('job_title', 100)->nullable()->after('national_id');
            $table->string('job_number', 30)->nullable()->after('job_title');
            $table->string('department', 100)->nullable()->after('job_number');
            $table->string('qualification', 80)->nullable()->after('department');
            $table->string('hire_date', 30)->nullable()->after('qualification');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'national_id', 'birth_date', 'nationality', 'grade',
                'guardian_name', 'guardian_relation', 'emergency_phone',
                'health_status', 'chronic_diseases', 'transport_type', 'address',
            ]);
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->dropColumn(['job_number', 'qualification', 'rank_level', 'weekly_quota', 'hire_date']);
        });

        Schema::table('vice_principals', function (Blueprint $table) {
            $table->dropColumn(['national_id', 'vp_track', 'job_number', 'qualification', 'specialty', 'hire_date']);
        });

        Schema::table('counselors', function (Blueprint $table) {
            $table->dropColumn(['national_id', 'job_number', 'qualification', 'specialty', 'assigned_grades', 'hire_date']);
        });

        Schema::table('administrative_staff', function (Blueprint $table) {
            $table->dropColumn(['national_id', 'job_title', 'job_number', 'department', 'qualification', 'hire_date']);
        });
    }
};
