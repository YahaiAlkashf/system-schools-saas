<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('school_budget_allocations')) {
            Schema::create('school_budget_allocations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('academic_year', 20)->default('1447-1448');
                $table->string('category', 40);
                $table->decimal('allocated_amount', 12, 2)->default(0);
                $table->timestamps();

                $table->unique(['school_id', 'academic_year', 'category'], 'budget_alloc_unique');
            });
        }

        if (! Schema::hasTable('school_vendors')) {
            Schema::create('school_vendors', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('name');
                $table->string('category', 40)->index();
                $table->string('contact_person', 150)->nullable();
                $table->string('phone', 40)->nullable();
                $table->string('contract_number', 80)->nullable();
                $table->string('rating', 40)->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        if (! Schema::hasTable('school_financial_transactions')) {
            Schema::create('school_financial_transactions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('academic_year', 20)->default('1447-1448');
                $table->string('voucher_number', 40)->index();
                $table->string('type', 30)->index();
                $table->string('budget_category', 40)->nullable()->index();
                $table->string('payment_method', 30)->default('bank_transfer');
                $table->decimal('amount', 12, 2);
                $table->string('party_name', 180)->nullable();
                $table->string('reference_no', 80)->nullable();
                $table->string('description');
                $table->date('transaction_date');
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->softDeletes();

                $table->index(['school_id', 'academic_year', 'type'], 'fin_tx_school_year_type_idx');
            });
        }

        if (! Schema::hasTable('school_assets')) {
            Schema::create('school_assets', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
                $table->string('asset_tag', 40)->unique();
                $table->string('name');
                $table->string('category', 40)->index();
                $table->string('serial_number', 120)->nullable();
                $table->string('condition', 30)->default('good')->index();
                $table->unsignedInteger('quantity')->default(1);
                $table->decimal('unit_value', 12, 2)->default(0);
                $table->string('location', 150)->nullable();
                $table->foreignId('custodian_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->date('acquired_at')->nullable();
                $table->text('notes')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->softDeletes();

                $table->index(['school_id', 'category']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('school_assets');
        Schema::dropIfExists('school_financial_transactions');
        Schema::dropIfExists('school_vendors');
        Schema::dropIfExists('school_budget_allocations');
    }
};
