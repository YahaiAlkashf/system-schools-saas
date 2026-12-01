<?php

namespace App\Models;

use App\Enums\CalendarEventType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AcademicCalendarEvent extends Model
{
    protected $fillable = [
        'academic_calendar_id',
        'school_id',
        'created_by',
        'region',
        'type',
        'title',
        'emoji',
        'start_date',
        'end_date',
        'term',
        'notes',
        'external_key',
    ];

    protected function casts(): array
    {
        return [
            'type' => CalendarEventType::class,
            'start_date' => 'date',
            'end_date' => 'date',
            'term' => 'integer',
        ];
    }

    public function calendar(): BelongsTo
    {
        return $this->belongsTo(AcademicCalendar::class, 'academic_calendar_id');
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
