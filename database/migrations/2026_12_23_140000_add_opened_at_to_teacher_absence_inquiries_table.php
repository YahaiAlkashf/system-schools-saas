<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teacher_absence_inquiries', function (Blueprint $table) {
            $table->timestamp('opened_at')->nullable()->after('whatsapp_sent_at');
            $table->unsignedInteger('opened_count')->default(0)->after('opened_at');
        });
    }

    public function down(): void
    {
        Schema::table('teacher_absence_inquiries', function (Blueprint $table) {
            $table->dropColumn(['opened_at', 'opened_count']);
        });
    }
};
