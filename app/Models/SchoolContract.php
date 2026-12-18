<?php

namespace App\Models;

use App\Enums\SchoolContractStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolContract extends Model
{
    protected $fillable = [
        'contract_number',
        'school_id',
        'subscription_plan_id',
        'template_id',
        'status',
        'auto_activate_on_sign',
        'education_type',
        'education_type_label',
        'rendered_body',
        'plan_snapshot',
        'principal_name',
        'principal_email',
        'principal_phone',
        'token',
        'signature_data',
        'signed_at',
        'signed_ip',
        'expires_at',
        'created_by',
    ];

    protected $casts = [
        'status' => SchoolContractStatus::class,
        'auto_activate_on_sign' => 'boolean',
        'plan_snapshot' => 'array',
        'signed_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(ContractTemplate::class, 'template_id');
    }
}
