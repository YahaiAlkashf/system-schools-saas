<?php

namespace App\Models;

use App\Enums\MeetingRoomStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolMeetingSession extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'title',
        'committee_name',
        'meeting_date',
        'start_time',
        'meeting_link',
        'chairperson_name',
        'status',
        'attendees',
        'agenda_items',
        'polls',
        'summary_minutes',
        'created_by',
    ];

    protected $casts = [
        'status' => MeetingRoomStatus::class,
        'meeting_date' => 'date',
        'attendees' => 'array',
        'agenda_items' => 'array',
        'polls' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
