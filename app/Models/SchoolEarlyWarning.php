<?php

namespace App\Models;

use App\Enums\WarningAlertStatus;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolEarlyWarning extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'student_id',
        'health_record_id',
        'student_name',
        'classroom_name',
        'parent_phone',
        'category',
        'risk_level',
        'status',
        'indicator_details',
        'intervention_plan',
        'parent_notified_at',
        'created_by',
    ];

    protected $casts = [
        'category' => WarningCategory::class,
        'risk_level' => WarningRiskLevel::class,
        'status' => WarningAlertStatus::class,
        'parent_notified_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function healthRecord(): BelongsTo
    {
        return $this->belongsTo(StudentHealthRecord::class, 'health_record_id');
    }
}
