<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_ai_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->unique()->constrained('schools')->cascadeOnDelete();
            $table->string('provider', 40)->default('gemini');
            $table->text('api_key')->nullable();
            $table->string('model', 120)->nullable();
            $table->string('base_url', 500)->nullable();
            $table->boolean('is_enabled')->default(false);
            $table->boolean('use_when_quota_exceeded')->default(true);
            $table->timestamp('last_tested_at')->nullable();
            $table->string('last_test_status', 30)->nullable();
            $table->string('last_test_message', 500)->nullable();
            $table->timestamps();
        });

        Schema::table('school_ai_generations', function (Blueprint $table) {
            if (! Schema::hasColumn('school_ai_generations', 'key_source')) {
                $table->string('key_source', 20)->default('platform')->after('provider_mode');
            }
            if (! Schema::hasColumn('school_ai_generations', 'model_used')) {
                $table->string('model_used', 120)->nullable()->after('key_source');
            }
            $table->index(['school_id', 'usage_month', 'key_source'], 'idx_ai_gen_school_month_source');
        });
    }

    public function down(): void
    {
        Schema::table('school_ai_generations', function (Blueprint $table) {
            $table->dropIndex('idx_ai_gen_school_month_source');
            if (Schema::hasColumn('school_ai_generations', 'model_used')) {
                $table->dropColumn('model_used');
            }
            if (Schema::hasColumn('school_ai_generations', 'key_source')) {
                $table->dropColumn('key_source');
            }
        });

        Schema::dropIfExists('school_ai_settings');
    }
};
