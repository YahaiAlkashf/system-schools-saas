<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'national_id')) {
                $table->string('national_id', 20)->nullable()->unique()->after('email');
            }
        });

        Schema::table('students', function (Blueprint $table) {
            if (! Schema::hasColumn('students', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('school_id')->constrained('users')->nullOnDelete();
                $table->index(['school_id', 'user_id'], 'students_school_user_idx');
            }
        });

        // Backfill national_id from staff profile tables into users.national_id where safe
        foreach (['teachers', 'vice_principals', 'counselors', 'administrative_staff'] as $profileTable) {
            if (Schema::hasTable($profileTable) && Schema::hasColumn($profileTable, 'national_id')) {
                $rows = DB::table($profileTable)
                    ->whereNotNull('national_id')
                    ->where('national_id', '!=', '')
                    ->get(['user_id', 'national_id']);

                foreach ($rows as $row) {
                    $nid = trim((string) $row->national_id);
                    if ($nid === '') {
                        continue;
                    }
                    $taken = DB::table('users')->where('national_id', $nid)->exists();
                    if (! $taken) {
                        DB::table('users')
                            ->where('id', $row->user_id)
                            ->whereNull('national_id')
                            ->update(['national_id' => $nid]);
                    }
                }
            }
        }
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (Schema::hasColumn('students', 'user_id')) {
                $table->dropIndex('students_school_user_idx');
                $table->dropConstrainedForeignId('user_id');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'national_id')) {
                $table->dropUnique(['national_id']);
                $table->dropColumn('national_id');
            }
        });
    }
};
