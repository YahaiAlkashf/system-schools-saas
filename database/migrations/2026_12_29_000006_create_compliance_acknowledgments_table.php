<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('compliance_acknowledgments')) {
            return;
        }

        Schema::create('compliance_acknowledgments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->nullable()->constrained('schools')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('agreement_type', 60);
            $table->string('version', 20)->default('1448.1');
            $table->timestamp('accepted_at');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'agreement_type', 'version'], 'compliance_ack_user_type_ver_unique');
            $table->index(['school_id', 'agreement_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('compliance_acknowledgments');
    }
};
