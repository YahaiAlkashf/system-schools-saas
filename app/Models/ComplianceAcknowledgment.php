<?php

namespace App\Models;

use App\Enums\ComplianceAgreementType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ComplianceAcknowledgment extends Model
{
    public const CURRENT_VERSION = '1448.1';

    protected $fillable = [
        'school_id',
        'user_id',
        'agreement_type',
        'version',
        'accepted_at',
        'ip_address',
    ];

    protected function casts(): array
    {
        return [
            'agreement_type' => ComplianceAgreementType::class,
            'accepted_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
