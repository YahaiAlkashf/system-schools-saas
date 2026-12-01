<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('custom_form_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('department', 60);
            $table->string('section', 80)->default('custom');
            $table->string('icon', 50)->default('post_add');
            $table->boolean('is_confidential')->default(false);
            $table->boolean('show_seal')->default(true);
            $table->boolean('is_active')->default(true);
            $table->json('schema_json');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'department', 'section']);
            $table->index(['school_id', 'is_active']);
        });

        Schema::table('school_form_records', function (Blueprint $table) {
            $table->string('form_key', 80)->nullable()->change();
            $table->foreignId('custom_template_id')
                ->nullable()
                ->after('form_key')
                ->constrained('custom_form_templates')
                ->nullOnDelete();
            $table->index(['school_id', 'custom_template_id']);
        });
    }

    public function down(): void
    {
        Schema::table('school_form_records', function (Blueprint $table) {
            $table->dropIndex(['school_id', 'custom_template_id']);
            $table->dropConstrainedForeignId('custom_template_id');
            $table->string('form_key', 80)->nullable(false)->change();
        });

        Schema::dropIfExists('custom_form_templates');
    }
};
