<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            if (! Schema::hasColumn('school_form_records', 'submitted_by')) {
                $table->foreignId('submitted_by')->nullable()->after('issued_at')->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('school_form_records', 'submitted_at')) {
                $table->timestamp('submitted_at')->nullable()->after('submitted_by');
            }
            if (! Schema::hasColumn('school_form_records', 'approved_by')) {
                $table->foreignId('approved_by')->nullable()->after('submitted_at')->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('school_form_records', 'approved_at')) {
                $table->timestamp('approved_at')->nullable()->after('approved_by');
            }
            if (! Schema::hasColumn('school_form_records', 'review_notes')) {
                $table->text('review_notes')->nullable()->after('approved_at');
            }
            if (! Schema::hasColumn('school_form_records', 'submitter_signature')) {
                $table->longText('submitter_signature')->nullable()->after('review_notes');
            }
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            if (Schema::hasColumn('school_form_records', 'submitter_signature')) {
                $table->dropColumn('submitter_signature');
            }
            if (Schema::hasColumn('school_form_records', 'review_notes')) {
                $table->dropColumn('review_notes');
            }
            if (Schema::hasColumn('school_form_records', 'approved_at')) {
                $table->dropColumn('approved_at');
            }
            if (Schema::hasColumn('school_form_records', 'approved_by')) {
                $table->dropConstrainedForeignId('approved_by');
            }
            if (Schema::hasColumn('school_form_records', 'submitted_at')) {
                $table->dropColumn('submitted_at');
            }
            if (Schema::hasColumn('school_form_records', 'submitted_by')) {
                $table->dropConstrainedForeignId('submitted_by');
            }
        });
    }
};
