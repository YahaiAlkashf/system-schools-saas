<?php

namespace App\Models;

use App\Enums\CouponDiscountType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DiscountCoupon extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'subscription_plan_id',
        'code',
        'discount_type',
        'discount_value',
        'max_uses',
        'used_count',
        'expires_at',
        'is_active',
    ];

    protected $casts = [
        'discount_type' => CouponDiscountType::class,
        'discount_value' => 'decimal:2',
        'max_uses' => 'integer',
        'used_count' => 'integer',
        'expires_at' => 'date',
        'is_active' => 'boolean',
    ];

    public function plan(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    public function calculateDiscount(float $subtotal, ?int $planId = null): float
    {
        if (! $this->is_active || $this->used_count >= $this->max_uses) {
            return 0.0;
        }
        if ($this->expires_at && $this->expires_at->endOfDay()->isPast()) {
            return 0.0;
        }
        if ($this->subscription_plan_id !== null && $planId !== null && (int) $this->subscription_plan_id !== $planId) {
            return 0.0;
        }

        if ($this->discount_type === CouponDiscountType::PERCENTAGE) {
            return round(min($subtotal, $subtotal * ((float) $this->discount_value / 100)), 2);
        }

        return round(min($subtotal, (float) $this->discount_value), 2);
    }
}
