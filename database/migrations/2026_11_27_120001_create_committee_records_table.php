<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('committee_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();

            $table->string('template_key', 100);
            $table->string('title', 255);
            $table->string('academic_year', 30);
            $table->string('status', 20)->default('draft');

            $table->string('school_name', 255)->nullable();
            $table->string('region_name', 255)->nullable();
            $table->string('principal_name', 255)->nullable();
            $table->unsignedSmallInteger('members_count')->default(0);

            $table->json('members')->nullable();
            $table->json('duties')->nullable();

            $table->timestamp('issued_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'template_key'], 'idx_committee_records_school_template');
            $table->index(['school_id', 'academic_year'], 'idx_committee_records_school_year');
            $table->index(['school_id', 'status'], 'idx_committee_records_school_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('committee_records');
    }
};
