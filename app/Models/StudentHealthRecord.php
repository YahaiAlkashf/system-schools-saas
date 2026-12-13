<?php

namespace App\Models;

use App\Enums\HealthConditionSeverity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class StudentHealthRecord extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'student_id',
        'student_name',
        'classroom_name',
        'condition_name',
        'severity',
        'emergency_protocol',
        'emergency_phone',
        'last_visit_date',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'severity' => HealthConditionSeverity::class,
        'last_visit_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
