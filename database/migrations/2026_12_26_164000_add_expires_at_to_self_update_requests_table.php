<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('self_update_requests', function (Blueprint $table) {
            if (! Schema::hasColumn('self_update_requests', 'original_snapshot')) {
                $table->json('original_snapshot')->nullable()->after('submitted_payload');
            }
            if (! Schema::hasColumn('self_update_requests', 'expires_at')) {
                $table->timestamp('expires_at')->nullable()->after('status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('self_update_requests', function (Blueprint $table) {
            if (Schema::hasColumn('self_update_requests', 'original_snapshot')) {
                $table->dropColumn('original_snapshot');
            }
            if (Schema::hasColumn('self_update_requests', 'expires_at')) {
                $table->dropColumn('expires_at');
            }
        });
    }
};
