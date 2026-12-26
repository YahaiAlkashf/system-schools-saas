<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            if (! Schema::hasColumn('schools', 'scheduled_plan_id')) {
                $table->foreignId('scheduled_plan_id')
                    ->nullable()
                    ->after('subscription_plan_id')
                    ->constrained('subscription_plans')
                    ->nullOnDelete();
            }
            if (! Schema::hasColumn('schools', 'scheduled_plan_effective_at')) {
                $table->date('scheduled_plan_effective_at')
                    ->nullable()
                    ->after('scheduled_plan_id');
            }
            if (! Schema::hasColumn('schools', 'data_purged_at')) {
                $table->timestamp('data_purged_at')
                    ->nullable()
                    ->after('subscription_ends_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            if (Schema::hasColumn('schools', 'scheduled_plan_id')) {
                $table->dropConstrainedForeignId('scheduled_plan_id');
            }
            if (Schema::hasColumn('schools', 'scheduled_plan_effective_at')) {
                $table->dropColumn('scheduled_plan_effective_at');
            }
            if (Schema::hasColumn('schools', 'data_purged_at')) {
                $table->dropColumn('data_purged_at');
            }
        });
    }
};
