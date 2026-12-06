<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * دورة الاعتماد على مرحلتين: الوكيل يعدّ ويوقّع، ثم المدير يعتمد بالختم.
     */
    public function up(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->foreignId('submitted_by')->nullable()->after('approver_id')->constrained('users')->nullOnDelete();
            $table->timestamp('submitted_at')->nullable()->after('submitted_by');
            $table->longText('vp_signature_data')->nullable()->after('submitted_at');
            $table->timestamp('vp_signed_at')->nullable()->after('vp_signature_data');
            $table->longText('approver_signature_data')->nullable()->after('approved_at');
            $table->timestamp('archived_at')->nullable()->after('approver_signature_data');
            $table->foreignId('archived_by')->nullable()->after('archived_at')->constrained('users')->nullOnDelete();

            $table->index(['school_id', 'status'], 'idx_form_records_school_status');
            $table->index(['school_id', 'archived_at'], 'idx_form_records_school_archived');
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->dropIndex('idx_form_records_school_status');
            $table->dropIndex('idx_form_records_school_archived');
            $table->dropForeign(['submitted_by']);
            $table->dropForeign(['archived_by']);
            $table->dropColumn([
                'submitted_by',
                'submitted_at',
                'vp_signature_data',
                'vp_signed_at',
                'approver_signature_data',
                'archived_at',
                'archived_by',
            ]);
        });
    }
};
