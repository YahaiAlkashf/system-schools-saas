<?php

namespace App\Models;

use App\Enums\ClassroomVisitObserverRole;
use App\Enums\ClassroomVisitStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassroomVisit extends Model
{
    protected $fillable = [
        'school_id',
        'observer_user_id',
        'observer_role',
        'teacher_user_id',
        'classroom_id',
        'visit_date',
        'period_number',
        'subject',
        'status',
        'rating_score',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'observer_role' => ClassroomVisitObserverRole::class,
            'status' => ClassroomVisitStatus::class,
            'visit_date' => 'date',
            'period_number' => 'integer',
            'rating_score' => 'integer',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function observer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'observer_user_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(SchoolClassroom::class, 'classroom_id');
    }
}
