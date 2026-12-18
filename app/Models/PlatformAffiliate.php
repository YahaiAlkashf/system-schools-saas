<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PlatformAffiliate extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'phone',
        'email',
        'referral_code',
        'commission_pct',
        'referrals_count',
        'total_earned',
        'total_paid',
        'is_active',
        'portal_token',
        'temp_code',
        'temp_code_expires_at',
        'education_directorate',
    ];

    protected $casts = [
        'commission_pct' => 'decimal:2',
        'referrals_count' => 'integer',
        'total_earned' => 'decimal:2',
        'total_paid' => 'decimal:2',
        'is_active' => 'boolean',
        'temp_code_expires_at' => 'datetime',
    ];
}
