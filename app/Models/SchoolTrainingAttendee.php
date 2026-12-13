<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolTrainingAttendee extends Model
{
    protected $fillable = [
        'school_id',
        'workshop_id',
        'user_id',
        'attendee_name',
        'attendee_role',
        'attended',
        'certificate_code',
        'badge_title',
    ];

    protected $casts = [
        'attended' => 'boolean',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function workshop(): BelongsTo
    {
        return $this->belongsTo(SchoolTrainingWorkshop::class, 'workshop_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
