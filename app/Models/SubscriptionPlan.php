<?php

namespace App\Models;

use App\Enums\BillingCycle;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SubscriptionPlan extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'billing_cycle',
        'price',
        'discount_percent',
        'price_after_discount',
        'vat_enabled',
        'vat_rate',
        'max_students',
        'ai_monthly_limit',
        'allowed_toolkit_keys',
        'custom_features',
        'features',
        'is_featured',
        'is_active',
        'is_public',
    ];

    protected $casts = [
        'billing_cycle' => BillingCycle::class,
        'price' => 'decimal:2',
        'discount_percent' => 'decimal:2',
        'price_after_discount' => 'decimal:2',
        'vat_enabled' => 'boolean',
        'vat_rate' => 'decimal:2',
        'max_students' => 'integer',
        'ai_monthly_limit' => 'integer',
        'allowed_toolkit_keys' => 'array',
        'custom_features' => 'array',
        'features' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'is_public' => 'boolean',
    ];
}
