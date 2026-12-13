<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            $table->string('education_track', 30)->default('public')->after('stage');
            $table->string('sector', 30)->default('boys')->after('education_track');
            $table->string('brand_color', 20)->nullable()->after('sector');
            $table->string('ministry_code', 40)->nullable()->after('brand_color');
        });

        Schema::create('school_staff_payrolls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('employee_name', 120);
            $table->string('national_id', 30)->nullable();
            $table->string('rank', 40)->default('practitioner');
            $table->unsignedTinyInteger('step_level')->default(1);
            $table->decimal('basic_salary', 10, 2)->default(0);
            $table->decimal('housing_allowance', 10, 2)->default(0);
            $table->decimal('transport_allowance', 10, 2)->default(700);
            $table->decimal('other_allowances', 10, 2)->default(0);
            $table->decimal('gosi_deduction', 10, 2)->default(0);
            $table->decimal('absence_deduction', 10, 2)->default(0);
            $table->decimal('net_salary', 10, 2)->default(0);
            $table->string('payroll_month', 10);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'payroll_month'], 'ssp_school_month_idx');
        });

        Schema::create('school_staff_leaves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('employee_name', 120);
            $table->string('leave_type', 30);
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedSmallInteger('days_count')->default(1);
            $table->string('status', 30)->default('pending');
            $table->decimal('deduction_amount', 10, 2)->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['school_id', 'status'], 'ssl_school_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_staff_leaves');
        Schema::dropIfExists('school_staff_payrolls');

        Schema::table('schools', function (Blueprint $table) {
            $table->dropColumn(['education_track', 'sector', 'brand_color', 'ministry_code']);
        });
    }
};
