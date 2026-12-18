<?php

namespace App\Models;

use App\Enums\MarketerLeadStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketerSchoolLead extends Model
{
    protected $fillable = [
        'affiliate_id',
        'school_name',
        'directorate',
        'contact_name',
        'contact_phone',
        'trial_days',
        'status',
        'commission_amount',
        'notes',
    ];

    protected $casts = [
        'status' => MarketerLeadStatus::class,
        'trial_days' => 'integer',
        'commission_amount' => 'decimal:2',
    ];

    public function affiliate(): BelongsTo
    {
        return $this->belongsTo(PlatformAffiliate::class, 'affiliate_id');
    }
}
