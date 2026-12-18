<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolFundAxis extends Model
{
    protected $fillable = [
        'school_id',
        'axis_number',
        'title',
        'allocated_amount',
        'spent_amount',
        'committee_decision',
        'is_approved',
        'updated_by',
    ];

    protected $casts = [
        'axis_number' => 'integer',
        'allocated_amount' => 'decimal:2',
        'spent_amount' => 'decimal:2',
        'is_approved' => 'boolean',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
