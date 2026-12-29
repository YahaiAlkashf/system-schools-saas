<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (! Schema::hasColumn('users', 'staff_type_code')) {
                    $table->string('staff_type_code', 10)->nullable()->after('role');
                }
                if (! Schema::hasColumn('users', 'unified_staff_number')) {
                    $table->string('unified_staff_number', 60)->nullable()->unique()->after('staff_type_code');
                }
            });
        }

        Schema::create('school_visitor_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('visitor_name', 160);
            $table->string('national_id', 30)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('visitor_type', 60)->default('ولي أمر');
            $table->string('purpose', 255);
            $table->string('host_person', 160)->nullable();
            $table->string('badge_code', 40)->nullable();
            $table->string('status', 20)->default('checked_in');
            $table->timestamp('checked_in_at')->useCurrent();
            $table->timestamp('checked_out_at')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'status']);
            $table->index(['school_id', 'checked_in_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_visitor_logs');
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (Schema::hasColumn('users', 'unified_staff_number')) {
                    $table->dropUnique(['unified_staff_number']);
                    $table->dropColumn('unified_staff_number');
                }
                if (Schema::hasColumn('users', 'staff_type_code')) {
                    $table->dropColumn('staff_type_code');
                }
            });
        }
    }
};
