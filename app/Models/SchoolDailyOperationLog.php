<?php

namespace App\Models;

use App\Enums\DailyOpsStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolDailyOperationLog extends Model
{
    protected $fillable = [
        'school_id',
        'log_date',
        'stage_name',
        'present_count',
        'absent_count',
        'late_count',
        'discipline_incidents',
        'status',
        'escalated_to_principal',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'log_date' => 'date',
        'present_count' => 'integer',
        'absent_count' => 'integer',
        'late_count' => 'integer',
        'discipline_incidents' => 'integer',
        'status' => DailyOpsStatus::class,
        'escalated_to_principal' => 'boolean',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
