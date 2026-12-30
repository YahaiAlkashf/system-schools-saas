<?php

namespace App\Models;

use App\Enums\ParentLeaveRequestStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParentLeaveRequest extends Model
{
    protected $fillable = [
        'school_id',
        'parent_user_id',
        'student_id',
        'leave_date',
        'pickup_time',
        'reason',
        'status',
        'reviewed_by',
        'review_notes',
    ];

    protected function casts(): array
    {
        return [
            'leave_date' => 'date',
            'status' => ParentLeaveRequestStatus::class,
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function parentUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_user_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
