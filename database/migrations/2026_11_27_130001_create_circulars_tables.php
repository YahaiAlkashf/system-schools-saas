<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('circulars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();

            $table->string('reference_number', 50)->nullable();
            $table->string('title', 255);
            $table->string('category', 50);
            $table->string('target_audience', 100)->nullable();
            $table->string('issue_date', 30)->nullable();
            $table->longText('content')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'category'], 'idx_circulars_school_category');
            $table->index(['school_id', 'reference_number'], 'idx_circulars_school_ref');
        });

        Schema::create('circular_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('circular_id')->constrained('circulars')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();

            $table->string('original_name', 255);
            $table->string('file_path', 500);
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('circular_attachments');
        Schema::dropIfExists('circulars');
    }
};
