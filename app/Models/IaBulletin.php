<?php

namespace App\Models;

use App\Enums\AwarenessTargetGroup;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaBulletin extends Model
{
    protected $fillable = [
        'school_id',
        'sequence_no',
        'title',
        'body',
        'target_group',
        'dispatched_count',
        'last_dispatched_at',
    ];

    protected $casts = [
        'target_group' => AwarenessTargetGroup::class,
        'last_dispatched_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
