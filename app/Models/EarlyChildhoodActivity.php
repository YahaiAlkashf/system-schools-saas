<?php

namespace App\Models;

use App\Enums\EarlyChildhoodDomain;
use App\Enums\EarlyChildhoodMastery;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EarlyChildhoodActivity extends Model
{
    protected $fillable = [
        'school_id',
        'child_name',
        'age_group',
        'domain',
        'activity_title',
        'mastery_level',
        'sensory_tools',
        'teacher_notes',
        'activity_date',
        'created_by',
    ];

    protected $casts = [
        'domain' => EarlyChildhoodDomain::class,
        'mastery_level' => EarlyChildhoodMastery::class,
        'activity_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
