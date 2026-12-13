<?php

namespace App\Models;

use App\Enums\TeacherRank;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolStaffPayroll extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'user_id',
        'employee_name',
        'national_id',
        'rank',
        'step_level',
        'basic_salary',
        'housing_allowance',
        'transport_allowance',
        'other_allowances',
        'gosi_deduction',
        'absence_deduction',
        'net_salary',
        'payroll_month',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'rank' => TeacherRank::class,
        'step_level' => 'integer',
        'basic_salary' => 'decimal:2',
        'housing_allowance' => 'decimal:2',
        'transport_allowance' => 'decimal:2',
        'other_allowances' => 'decimal:2',
        'gosi_deduction' => 'decimal:2',
        'absence_deduction' => 'decimal:2',
        'net_salary' => 'decimal:2',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
