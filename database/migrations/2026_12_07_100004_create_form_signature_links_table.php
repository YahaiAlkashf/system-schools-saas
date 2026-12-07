<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * روابط التوقيع الخارجي: يولّدها الوكيل ويشاركها بنفسه، ولا يرسل النظام أي رسالة.
     */
    public function up(): void
    {
        Schema::create('form_signature_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_form_record_id')->constrained('school_form_records')->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('token_hash', 64)->unique();
            $table->string('signer_name', 120);
            $table->string('signer_role', 120)->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('signed_at')->nullable();
            $table->longText('signature_data')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();

            $table->index(['school_form_record_id', 'signed_at'], 'idx_signature_links_record');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('form_signature_links');
    }
};
