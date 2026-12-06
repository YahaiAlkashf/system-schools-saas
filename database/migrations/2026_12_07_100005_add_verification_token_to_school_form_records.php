<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * رمز التحقق الذي يحمله رمز QR في المستند المطبوع، ويقود إلى صفحة تحقق عامة.
     */
    public function up(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->string('verification_token', 64)->nullable()->unique()->after('archived_by');
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->dropUnique(['verification_token']);
            $table->dropColumn('verification_token');
        });
    }
};
