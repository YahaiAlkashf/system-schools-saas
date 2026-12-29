<?php

namespace App\Models;

use App\Enums\AwarenessAxis;
use App\Enums\AwarenessPlanStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaPlanWeek extends Model
{
    protected $fillable = [
        'school_id',
        'week_number',
        'term',
        'axis',
        'title',
        'owner',
        'status',
        'notes',
        'completed_at',
        'updated_by',
    ];

    protected $casts = [
        'axis' => AwarenessAxis::class,
        'status' => AwarenessPlanStatus::class,
        'completed_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
