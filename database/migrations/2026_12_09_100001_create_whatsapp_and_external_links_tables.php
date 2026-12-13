<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_whatsapp_instances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('instance_name', 80)->unique();
            $table->string('status', 30)->default('disconnected');
            $table->string('phone_number', 30)->nullable();
            $table->longText('qr_code_base64')->nullable();
            $table->timestamp('connected_at')->nullable();
            $table->json('auto_notify_settings')->nullable();
            $table->timestamps();
        });

        Schema::create('school_whatsapp_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('recipient_name', 140)->nullable();
            $table->string('recipient_phone', 30);
            $table->string('message_type', 40)->default('general');
            $table->text('message_body');
            $table->string('status', 20)->default('sent');
            $table->string('provider_message_id', 120)->nullable();
            $table->text('error_message')->nullable();
            $table->foreignId('sent_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'status'], 'swm_school_status_idx');
        });

        Schema::create('external_form_signatures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('token', 64)->unique();
            $table->foreignId('form_record_id')->nullable()->constrained('school_form_records')->nullOnDelete();
            $table->string('title', 200);
            $table->string('recipient_name', 140);
            $table->string('recipient_phone', 30)->nullable();
            $table->text('document_summary')->nullable();
            $table->text('statement_text')->nullable();
            $table->longText('signature_data')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'signed_at'], 'efs_school_signed_idx');
        });

        Schema::create('self_update_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('token', 64)->unique();
            $table->string('target_type', 20);
            $table->unsignedBigInteger('target_id')->nullable();
            $table->string('target_name', 140);
            $table->string('target_phone', 30)->nullable();
            $table->string('status', 20)->default('pending');
            $table->json('submitted_payload')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'status'], 'sur_school_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('self_update_requests');
        Schema::dropIfExists('external_form_signatures');
        Schema::dropIfExists('school_whatsapp_messages');
        Schema::dropIfExists('school_whatsapp_instances');
    }
};
