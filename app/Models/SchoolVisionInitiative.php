<?php

namespace App\Models;

use App\Enums\InitiativeStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolVisionInitiative extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'pillar',
        'title',
        'owner_name',
        'progress_pct',
        'status',
        'description',
        'created_by',
    ];

    protected $casts = [
        'status' => InitiativeStatus::class,
        'progress_pct' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
