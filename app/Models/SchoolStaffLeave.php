<?php

namespace App\Models;

use App\Enums\StaffLeaveStatus;
use App\Enums\StaffLeaveType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolStaffLeave extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'user_id',
        'employee_name',
        'leave_type',
        'start_date',
        'end_date',
        'days_count',
        'status',
        'deduction_amount',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'leave_type' => StaffLeaveType::class,
        'status' => StaffLeaveStatus::class,
        'start_date' => 'date',
        'end_date' => 'date',
        'days_count' => 'integer',
        'deduction_amount' => 'decimal:2',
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
