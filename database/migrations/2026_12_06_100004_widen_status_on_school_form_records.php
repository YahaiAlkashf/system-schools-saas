<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The new approval lifecycle keys (for example referred_to_education_department) are
        // longer than the original 20 characters.
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->string('status', 40)->default('draft')->change();
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->string('status', 20)->default('draft')->change();
        });
    }
};
