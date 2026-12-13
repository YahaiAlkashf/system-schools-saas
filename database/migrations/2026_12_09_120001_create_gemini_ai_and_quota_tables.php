<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscription_plans', function (Blueprint $table) {
            $table->unsignedInteger('ai_monthly_limit')->default(50)->after('max_students');
        });

        Schema::table('schools', function (Blueprint $table) {
            $table->foreignId('subscription_plan_id')->nullable()->after('is_trial')->constrained('subscription_plans')->nullOnDelete();
            $table->unsignedInteger('ai_monthly_limit_override')->nullable()->after('subscription_plan_id');
        });

        Schema::create('school_ai_generations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('tool_type', 40);
            $table->string('title', 200);
            $table->text('prompt_summary')->nullable();
            $table->longText('output_text');
            $table->unsignedInteger('tokens_used')->default(0);
            $table->string('usage_month', 10);
            $table->string('provider_mode', 20)->default('gemini');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'usage_month'], 'sag_school_month_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_ai_generations');

        Schema::table('schools', function (Blueprint $table) {
            $table->dropConstrainedForeignId('subscription_plan_id');
            $table->dropColumn('ai_monthly_limit_override');
        });

        Schema::table('subscription_plans', function (Blueprint $table) {
            $table->dropColumn('ai_monthly_limit');
        });
    }
};
