<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class StudentVolunteerHour extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'student_id',
        'student_name',
        'classroom_name',
        'activity_title',
        'organization_name',
        'hours',
        'activity_date',
        'certificate_code',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'hours' => 'integer',
        'activity_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
