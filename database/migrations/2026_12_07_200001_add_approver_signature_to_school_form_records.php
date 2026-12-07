<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            if (! Schema::hasColumn('school_form_records', 'approver_signature')) {
                $table->longText('approver_signature')->nullable()->after('submitter_signature');
            }
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            if (Schema::hasColumn('school_form_records', 'approver_signature')) {
                $table->dropColumn('approver_signature');
            }
        });
    }
};
