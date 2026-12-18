<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('platform_affiliates', function (Blueprint $table) {
            if (! Schema::hasColumn('platform_affiliates', 'portal_token')) {
                $table->string('portal_token', 64)->nullable()->unique()->after('is_active');
                $table->string('temp_code', 32)->nullable()->after('portal_token');
                $table->timestamp('temp_code_expires_at')->nullable()->after('temp_code');
                $table->string('education_directorate', 120)->nullable()->after('temp_code_expires_at');
            }
        });

        Schema::create('marketer_school_leads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('affiliate_id')->constrained('platform_affiliates')->cascadeOnDelete();
            $table->string('school_name', 180);
            $table->string('directorate', 120);
            $table->string('contact_name', 140);
            $table->string('contact_phone', 30);
            $table->unsignedSmallInteger('trial_days')->default(30);
            $table->string('status', 30)->default('trial');
            $table->decimal('commission_amount', 10, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['affiliate_id', 'status'], 'msl_aff_status_idx');
        });

        Schema::create('education_directorate_messages', function (Blueprint $table) {
            $table->id();
            $table->string('directorate_name', 120);
            $table->string('reference_number', 50);
            $table->string('subject', 200);
            $table->text('message_body');
            $table->string('status', 30)->default('sent');
            $table->timestamp('sent_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('platform_owner_expenses', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('category', 50);
            $table->decimal('amount', 12, 2);
            $table->string('billing_cycle', 30)->default('monthly');
            $table->date('expense_date');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('platform_electronic_contracts', function (Blueprint $table) {
            $table->id();
            $table->string('contract_number', 50)->unique();
            $table->foreignId('school_id')->nullable()->constrained('schools')->nullOnDelete();
            $table->string('school_name', 180);
            $table->string('principal_name', 160);
            $table->decimal('total_value', 12, 2);
            $table->string('addons_summary', 255)->nullable();
            $table->text('contract_terms');
            $table->string('signed_token', 64)->unique();
            $table->timestamp('signed_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_electronic_contracts');
        Schema::dropIfExists('platform_owner_expenses');
        Schema::dropIfExists('education_directorate_messages');
        Schema::dropIfExists('marketer_school_leads');

        Schema::table('platform_affiliates', function (Blueprint $table) {
            foreach (['education_directorate', 'temp_code_expires_at', 'temp_code', 'portal_token'] as $col) {
                if (Schema::hasColumn('platform_affiliates', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
