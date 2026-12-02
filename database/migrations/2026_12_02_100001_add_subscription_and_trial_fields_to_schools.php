<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            $table->boolean('is_trial')->default(false)->after('is_active')->index();
            $table->decimal('subscription_price', 10, 2)->nullable()->after('is_trial');
            $table->date('subscription_starts_at')->nullable()->after('subscription_price');
            $table->date('subscription_ends_at')->nullable()->after('subscription_starts_at')->index();
            $table->text('subscription_notes')->nullable()->after('subscription_ends_at');
        });

        Schema::create('platform_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100)->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        DB::table('platform_settings')->insert([
            'key' => 'default_annual_price',
            'value' => '1500',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');

        Schema::table('schools', function (Blueprint $table) {
            $table->dropIndex(['is_trial']);
            $table->dropIndex(['subscription_ends_at']);
            $table->dropColumn([
                'is_trial',
                'subscription_price',
                'subscription_starts_at',
                'subscription_ends_at',
                'subscription_notes',
            ]);
        });
    }
};
