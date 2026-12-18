<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            if (! Schema::hasColumn('schools', 'education_type')) {
                $table->string('education_type', 20)->default('government')->after('stage');
            }
            if (! Schema::hasColumn('schools', 'subscription_plan_snapshot')) {
                $table->json('subscription_plan_snapshot')->nullable()->after('subscription_plan_id');
            }
            if (! Schema::hasColumn('schools', 'trial_ends_at')) {
                $table->timestamp('trial_ends_at')->nullable()->after('subscription_ends_at');
            }
            if (! Schema::hasColumn('schools', 'trial_duration_value')) {
                $table->unsignedInteger('trial_duration_value')->nullable()->after('trial_ends_at');
            }
            if (! Schema::hasColumn('schools', 'trial_duration_unit')) {
                $table->string('trial_duration_unit', 20)->nullable()->after('trial_duration_value');
            }
            if (! Schema::hasColumn('schools', 'pending_payment_activation')) {
                $table->boolean('pending_payment_activation')->default(false)->after('is_active');
            }
        });

        Schema::table('subscription_plans', function (Blueprint $table) {
            if (! Schema::hasColumn('subscription_plans', 'is_public')) {
                $table->boolean('is_public')->default(true)->after('is_active');
            }
            if (! Schema::hasColumn('subscription_plans', 'discount_percent')) {
                $table->decimal('discount_percent', 5, 2)->default(0)->after('price');
            }
            if (! Schema::hasColumn('subscription_plans', 'price_after_discount')) {
                $table->decimal('price_after_discount', 10, 2)->nullable()->after('discount_percent');
            }
            if (! Schema::hasColumn('subscription_plans', 'vat_enabled')) {
                $table->boolean('vat_enabled')->default(true)->after('price_after_discount');
            }
            if (! Schema::hasColumn('subscription_plans', 'vat_rate')) {
                $table->decimal('vat_rate', 5, 2)->default(15.00)->after('vat_enabled');
            }
            if (! Schema::hasColumn('subscription_plans', 'allowed_toolkit_keys')) {
                $table->json('allowed_toolkit_keys')->nullable()->after('ai_monthly_limit');
            }
            if (! Schema::hasColumn('subscription_plans', 'custom_features')) {
                $table->json('custom_features')->nullable()->after('allowed_toolkit_keys');
            }
        });

        if (! Schema::hasTable('contract_templates')) {
            Schema::create('contract_templates', function (Blueprint $table) {
                $table->id();
                $table->string('name', 160)->default('مسودة العقد الإلكتروني الرسمية');
                $table->longText('body');
                $table->boolean('is_default')->default(true);
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('school_contracts')) {
            Schema::create('school_contracts', function (Blueprint $table) {
                $table->id();
                $table->string('contract_number', 60)->unique();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->foreignId('subscription_plan_id')->nullable()->constrained('subscription_plans')->nullOnDelete();
                $table->foreignId('template_id')->nullable()->constrained('contract_templates')->nullOnDelete();
                $table->string('status', 30)->default('pending_signature');
                $table->boolean('auto_activate_on_sign')->default(true);
                $table->string('education_type', 20);
                $table->string('education_type_label', 40);
                $table->longText('rendered_body');
                $table->json('plan_snapshot');
                $table->string('principal_name', 160)->nullable();
                $table->string('principal_email', 180)->nullable();
                $table->string('principal_phone', 40)->nullable();
                $table->string('token', 64)->unique();
                $table->longText('signature_data')->nullable();
                $table->timestamp('signed_at')->nullable();
                $table->string('signed_ip', 45)->nullable();
                $table->timestamp('expires_at')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->index(['school_id', 'status'], 'sc_school_status_idx');
            });
        }

        if (! Schema::hasTable('notifications')) {
            Schema::create('notifications', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('type');
                $table->morphs('notifiable');
                $table->text('data');
                $table->timestamp('read_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('school_contracts');
        Schema::dropIfExists('contract_templates');

        Schema::table('subscription_plans', function (Blueprint $table) {
            foreach (['custom_features', 'allowed_toolkit_keys', 'vat_rate', 'vat_enabled', 'price_after_discount', 'discount_percent', 'is_public'] as $col) {
                if (Schema::hasColumn('subscription_plans', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('schools', function (Blueprint $table) {
            foreach (['pending_payment_activation', 'trial_duration_unit', 'trial_duration_value', 'trial_ends_at', 'subscription_plan_snapshot', 'education_type'] as $col) {
                if (Schema::hasColumn('schools', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
