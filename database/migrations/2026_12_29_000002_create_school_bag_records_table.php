<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_bag_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('bag_id', 10)->index();
            $table->string('subbag_id', 20)->index();
            $table->string('record_code', 30)->index();
            $table->string('record_title', 255);
            $table->string('academic_year', 40)->nullable();
            $table->date('record_date')->nullable();
            $table->string('prepared_by', 160)->nullable();
            $table->string('approved_by', 160)->nullable();
            $table->string('status', 20)->default('draft'); // draft, approved
            $table->text('summary')->nullable();
            $table->json('rows')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'bag_id']);
            $table->index(['school_id', 'record_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_bag_records');
    }
};
