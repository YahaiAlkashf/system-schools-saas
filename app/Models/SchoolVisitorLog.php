<?php

namespace App\Models;

use App\Enums\VisitorLogStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolVisitorLog extends Model
{
    protected $fillable = [
        'school_id',
        'visitor_name',
        'national_id',
        'phone',
        'visitor_type',
        'purpose',
        'host_person',
        'badge_code',
        'status',
        'checked_in_at',
        'checked_out_at',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'status' => VisitorLogStatus::class,
        'checked_in_at' => 'datetime',
        'checked_out_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
