<?php

namespace App\Models;

use App\Enums\TeacherAttendanceType;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherAbsence extends Model
{
    protected $fillable = [
        'school_id',
        'teacher_user_id',
        'absence_date',
        'day_of_week',
        'type',
        'period_number',
        'reason',
        'notes',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'absence_date' => 'date',
            'day_of_week' => 'integer',
            'type' => TeacherAttendanceType::class,
            'period_number' => 'integer',
        ];
    }

    /**
     * تخزين التاريخ دائماً بالصيغة YYYY-MM-DD حتى يطابق قيد التفرد (school, teacher, date, type, period)
     * على كل قواعد البيانات، مع بقاء القيمة Carbon عند القراءة عبر الـ cast.
     */
    protected function absenceDate(): Attribute
    {
        return Attribute::make(
            set: fn ($value) => $value === null ? null : $this->asDate($value)->toDateString(),
        );
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
