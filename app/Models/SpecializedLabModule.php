<?php

namespace App\Models;

use App\Enums\SpecializedLabTrack;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SpecializedLabModule extends Model
{
    protected $fillable = [
        'school_id',
        'track',
        'title',
        'level_badge',
        'target_grade',
        'objective',
        'procedure_steps',
        'resource_link',
        'created_by',
    ];

    protected $casts = [
        'track' => SpecializedLabTrack::class,
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
