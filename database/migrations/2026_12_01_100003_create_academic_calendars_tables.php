<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_calendars', function (Blueprint $table) {
            $table->id();
            $table->string('academic_year', 40);
            $table->string('region', 20);
            $table->string('label');
            $table->string('source_url')->nullable();
            $table->json('milestones')->nullable();
            $table->json('stats')->nullable();
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();

            $table->unique(['academic_year', 'region']);
        });

        Schema::create('academic_calendar_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_calendar_id')
                ->nullable()
                ->constrained('academic_calendars')
                ->cascadeOnDelete();
            $table->foreignId('school_id')
                ->nullable()
                ->constrained('schools')
                ->cascadeOnDelete();
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->string('region', 20)->default('all');
            $table->string('type', 30);
            $table->string('title');
            $table->string('emoji', 20)->nullable();
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->unsignedTinyInteger('term')->nullable();
            $table->text('notes')->nullable();
            $table->string('external_key', 100)->nullable();
            $table->timestamps();

            $table->index(['school_id', 'start_date']);
            $table->index(['region', 'type', 'start_date']);
            $table->index('external_key');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_calendar_events');
        Schema::dropIfExists('academic_calendars');
    }
};
