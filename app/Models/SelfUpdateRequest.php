<?php

namespace App\Models;

use App\Enums\SelfUpdateRequestStatus;
use App\Enums\SelfUpdateTargetType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SelfUpdateRequest extends Model
{
    protected $fillable = [
        'school_id',
        'token',
        'target_type',
        'target_id',
        'target_name',
        'target_phone',
        'status',
        'expires_at',
        'submitted_payload',
        'original_snapshot',
        'submitted_at',
        'reviewed_at',
        'reviewed_by',
        'created_by',
    ];

    protected $casts = [
        'target_type' => SelfUpdateTargetType::class,
        'status' => SelfUpdateRequestStatus::class,
        'submitted_payload' => 'array',
        'original_snapshot' => 'array',
        'expires_at' => 'datetime',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }
}
