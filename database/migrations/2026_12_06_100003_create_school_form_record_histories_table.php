<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_form_record_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_form_record_id')->constrained('school_form_records')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 40);
            $table->string('from_status', 40)->nullable();
            $table->string('to_status', 40)->nullable();
            $table->text('notes')->nullable();
            $table->json('changes')->nullable();
            $table->timestamps();

            $table->index(['school_form_record_id', 'created_at'], 'idx_form_history_record_created');
            $table->index(['school_form_record_id', 'action'], 'idx_form_history_record_action');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_form_record_histories');
    }
};
