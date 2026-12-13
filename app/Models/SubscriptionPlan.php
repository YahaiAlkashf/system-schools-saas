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
        'max_students',
        'ai_monthly_limit',
        'features',
        'is_featured',
        'is_active',
    ];

    protected $casts = [
        'billing_cycle' => BillingCycle::class,
        'price' => 'decimal:2',
        'max_students' => 'integer',
        'features' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
    ];
}
