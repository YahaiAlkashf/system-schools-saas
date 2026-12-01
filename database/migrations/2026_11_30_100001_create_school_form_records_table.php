<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_form_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('department', 60);
            $table->string('section', 80);
            $table->string('form_key', 80);
            $table->string('form_code', 20);
            $table->string('title');
            $table->string('status', 20)->default('draft');
            $table->string('academic_year', 40)->nullable();
            $table->string('semester', 60)->nullable();
            $table->string('record_date', 40)->nullable();
            $table->string('subject_name')->nullable();
            $table->boolean('is_confidential')->default(false);
            $table->json('header_meta')->nullable();
            $table->json('payload')->nullable();
            $table->timestamp('issued_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'department', 'section']);
            $table->index(['school_id', 'form_key']);
            $table->index(['school_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_form_records');
    }
};
