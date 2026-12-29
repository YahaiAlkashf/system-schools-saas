<?php

namespace App\Models;

use App\Enums\AwarenessTargetGroup;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaSurvey extends Model
{
    protected $fillable = [
        'school_id',
        'month_number',
        'month_label',
        'target_group',
        'responses_count',
        'satisfaction_pct',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'target_group' => AwarenessTargetGroup::class,
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
