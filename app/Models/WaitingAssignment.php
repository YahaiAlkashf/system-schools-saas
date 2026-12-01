<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WaitingAssignment extends Model
{
    protected $fillable = [
        'school_id',
        'waiting_date',
        'day_of_week',
        'period_number',
        'classroom_id',
        'absent_teacher_id',
        'substitute_teacher_id',
        'subject',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'waiting_date' => 'date',
            'day_of_week' => 'integer',
            'period_number' => 'integer',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(SchoolClassroom::class, 'classroom_id');
    }

    public function absentTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'absent_teacher_id');
    }

    public function substituteTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'substitute_teacher_id');
    }
}
