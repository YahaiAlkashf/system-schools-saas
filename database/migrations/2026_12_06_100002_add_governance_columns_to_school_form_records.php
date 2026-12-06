<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->foreignId('approver_id')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->string('confidentiality_level', 30)->nullable()->after('is_confidential');
            $table->string('priority', 20)->nullable()->after('confidentiality_level');
            $table->date('due_date')->nullable()->after('priority');
            $table->string('reference', 60)->nullable()->after('due_date');
            $table->string('documentation_channel', 40)->nullable()->after('reference');
            $table->string('impact_indicator', 40)->nullable()->after('documentation_channel');
            $table->string('form_scope', 60)->nullable()->after('impact_indicator');
            $table->timestamp('approved_at')->nullable()->after('issued_at');
            $table->text('review_notes')->nullable()->after('approved_at');

            $table->index(['school_id', 'due_date'], 'idx_form_records_school_due');
            $table->index(['school_id', 'reference'], 'idx_form_records_school_reference');
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->dropIndex('idx_form_records_school_due');
            $table->dropIndex('idx_form_records_school_reference');
            $table->dropForeign(['approver_id']);
            $table->dropColumn([
                'approver_id',
                'confidentiality_level',
                'priority',
                'due_date',
                'reference',
                'documentation_channel',
                'impact_indicator',
                'form_scope',
                'approved_at',
                'review_notes',
            ]);
        });
    }
};
