<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IrtiqaaProgressCard extends Model
{
    protected $fillable = [
        'school_id',
        'student_id',
        'student_name',
        'classroom_name',
        'parent_phone',
        'period_label',
        'academic_rating',
        'behavior_rating',
        'attendance_rating',
        'strengths',
        'improvement_areas',
        'family_advice',
        'share_token',
        'whatsapp_sent_at',
        'created_by',
    ];

    protected $casts = [
        'academic_rating' => 'integer',
        'behavior_rating' => 'integer',
        'attendance_rating' => 'integer',
        'whatsapp_sent_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
