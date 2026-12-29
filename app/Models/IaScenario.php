<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaScenario extends Model
{
    protected $fillable = [
        'school_id',
        'title',
        'stage',
        'question',
        'takeaway',
        'is_custom',
        'created_by',
    ];

    protected $casts = [
        'is_custom' => 'boolean',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
