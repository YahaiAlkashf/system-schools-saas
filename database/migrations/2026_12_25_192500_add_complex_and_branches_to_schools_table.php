<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            if (! Schema::hasColumn('schools', 'is_complex')) {
                $table->boolean('is_complex')->default(false)->after('name');
            }
        });

        Schema::create('school_branches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name', 255);
            $table->string('ministry_code', 40)->nullable();
            $table->string('official_stamp_path', 500)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['school_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_branches');

        Schema::table('schools', function (Blueprint $table) {
            if (Schema::hasColumn('schools', 'is_complex')) {
                $table->dropColumn('is_complex');
            }
        });
    }
};
