<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlatformElectronicContract extends Model
{
    protected $fillable = [
        'contract_number',
        'school_id',
        'school_name',
        'principal_name',
        'total_value',
        'addons_summary',
        'contract_terms',
        'signed_token',
        'signed_at',
        'created_by',
    ];

    protected $casts = [
        'total_value' => 'decimal:2',
        'signed_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
