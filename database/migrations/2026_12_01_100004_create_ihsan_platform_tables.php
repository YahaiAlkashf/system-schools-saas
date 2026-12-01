<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ihsan_campaigns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('target_amount', 12, 2)->default(5000);
            $table->string('status', 20)->default('active');
            $table->string('public_token', 40)->unique();
            $table->date('starts_at')->nullable();
            $table->date('ends_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status']);
        });

        Schema::create('ihsan_donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('campaign_id')->constrained('ihsan_campaigns')->cascadeOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('donor_name');
            $table->string('classroom', 80)->nullable();
            $table->string('receipt_number', 40);
            $table->decimal('amount', 10, 2);
            $table->string('payment_method', 20)->default('cash');
            $table->boolean('is_anonymous')->default(false);
            $table->text('notes')->nullable();
            $table->timestamp('donated_at');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'campaign_id']);
            $table->index(['school_id', 'student_id']);
            $table->index(['school_id', 'receipt_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ihsan_donations');
        Schema::dropIfExists('ihsan_campaigns');
    }
};
