<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->string('national_id', 20)->nullable()->after('subject');
            $table->string('job_title', 100)->nullable()->after('national_id');
            $table->string('current_work', 100)->nullable()->after('job_title');
            $table->string('specialty', 100)->nullable()->after('current_work');
            $table->string('qualification_date', 30)->nullable()->after('specialty');
            $table->string('professional_license', 20)->nullable()->after('qualification_date');
        });
    }

    public function down(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->dropColumn([
                'national_id',
                'job_title',
                'current_work',
                'specialty',
                'qualification_date',
                'professional_license',
            ]);
        });
    }
};
