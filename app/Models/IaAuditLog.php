<?php

namespace App\Models;

use App\Enums\AwarenessAuditAction;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaAuditLog extends Model
{
    protected $fillable = [
        'school_id',
        'user_id',
        'actor_name',
        'actor_role',
        'action_type',
        'details',
    ];

    protected $casts = [
        'action_type' => AwarenessAuditAction::class,
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
