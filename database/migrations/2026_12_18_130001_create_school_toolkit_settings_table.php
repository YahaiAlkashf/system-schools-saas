<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_toolkit_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('toolkit_key', 60);
            $table->boolean('is_enabled')->default(true);
            $table->json('allowed_roles')->nullable();
            $table->json('allowed_user_ids')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['school_id', 'toolkit_key'], 'sts_school_key_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_toolkit_settings');
    }
};
