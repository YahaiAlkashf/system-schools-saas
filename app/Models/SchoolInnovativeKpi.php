<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolInnovativeKpi extends Model
{
    protected $fillable = [
        'school_id',
        'code',
        'title',
        'category',
        'score_pct',
        'target_pct',
        'toolkit_key',
        'notes',
        'updated_by',
    ];

    protected $casts = [
        'score_pct' => 'integer',
        'target_pct' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
