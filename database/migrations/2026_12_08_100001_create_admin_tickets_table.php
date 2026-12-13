<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('admin_tickets')) {
            return;
        }

        Schema::create('admin_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('ticket_number', 40)->index();
            $table->string('category', 40)->index();
            $table->string('priority', 20)->default('normal')->index();
            $table->string('status', 30)->default('in_progress')->index();
            $table->string('target_entity', 150)->nullable();
            $table->string('reference_no', 80)->nullable();
            $table->string('title');
            $table->text('details')->nullable();
            $table->text('resolution_notes')->nullable();
            $table->date('reported_at');
            $table->date('closed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_tickets');
    }
};
