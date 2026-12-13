<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('admin_operational_tasks')) {
            return;
        }

        Schema::create('admin_operational_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('domain', 40)->index();
            $table->unsignedTinyInteger('term')->default(1);
            $table->string('title');
            $table->string('target_indicator')->nullable();
            $table->text('evidence_summary')->nullable();
            $table->string('evidence_link', 500)->nullable();
            $table->string('status', 30)->default('in_progress')->index();
            $table->date('due_date')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'domain']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_operational_tasks');
    }
};
