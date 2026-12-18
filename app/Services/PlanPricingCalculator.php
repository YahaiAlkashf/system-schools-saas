<?php

namespace App\Services;

use App\Enums\SchoolToolkitKey;
use App\Models\School;
use App\Models\SubscriptionPlan;
use Illuminate\Validation\ValidationException;

class PlanPricingCalculator
{
    /**
     * Calculate discount FIRST on base price, then VAT on net amount after discount.
     *
     * @return array<string, mixed>
     */
    public static function calculate(
        float $priceBeforeDiscount,
        ?float $discountPercent = 0,
        ?float $priceAfterDiscount = null,
        bool $vatEnabled = true,
        float $vatRate = 15.0,
        bool $strictDiscountValidation = false
    ): array {
        $base = round(max(0, $priceBeforeDiscount), 2);
        $hasDiscount = false;

        if ($priceAfterDiscount !== null) {
            $after = round((float) $priceAfterDiscount, 2);
            if ($after < 0) {
                throw ValidationException::withMessages([
                    'price_after_discount' => 'السعر بعد الخصم يجب أن يكون أكبر من أو يساوي 0.',
                ]);
            }
            if ($strictDiscountValidation && $after >= $base && $base > 0) {
                throw ValidationException::withMessages([
                    'price_after_discount' => 'عند تفعيل الخصم يجب أن يكون السعر بعد الخصم أقل فعلياً من السعر قبل الخصم.',
                ]);
            }
            if ($after > $base) {
                throw ValidationException::withMessages([
                    'price_after_discount' => 'السعر بعد الخصم لا يمكن أن يكون أكبر من السعر قبل الخصم.',
                ]);
            }
            $discountAmount = round($base - $after, 2);
            $discPct = $base > 0 ? round(($discountAmount / $base) * 100, 2) : 0.0;
            $hasDiscount = $discountAmount > 0;
        } else {
            $discPct = round(max(0, (float) ($discountPercent ?? 0)), 2);
            if ($strictDiscountValidation && $discPct <= 0) {
                throw ValidationException::withMessages([
                    'discount_percent' => 'نسبة الخصم يجب أن تكون أكبر من 0 عند تفعيل الخصم.',
                ]);
            }
            if ($discPct >= 100 && $strictDiscountValidation) {
                throw ValidationException::withMessages([
                    'discount_percent' => 'نسبة الخصم يجب أن تكون أقل من 100%.',
                ]);
            }
            if ($discPct > 100) {
                throw ValidationException::withMessages([
                    'discount_percent' => 'نسبة الخصم لا يمكن أن تتجاوز 100%.',
                ]);
            }
            $discountAmount = round(($base * $discPct) / 100, 2);
            $after = round(max(0, $base - $discountAmount), 2);
            $hasDiscount = $discountAmount > 0;
        }

        $effectiveVatRate = $vatEnabled ? round(max(0, $vatRate), 2) : 0.0;
        $vatAmount = $vatEnabled ? round(($after * $effectiveVatRate) / 100, 2) : 0.0;
        $grossAmount = round($after + $vatAmount, 2);

        return [
            'price_before_discount' => $base,
            'has_discount' => $hasDiscount,
            'discount_percent' => $discPct,
            'discount_amount' => $discountAmount,
            'price_after_discount' => $after,
            'net_amount' => $after,
            'vat_enabled' => $vatEnabled,
            'vat_rate' => $effectiveVatRate,
            'vat_amount' => $vatAmount,
            'gross_amount' => $grossAmount,
        ];
    }

    /**
     * Build a frozen snapshot array for a subscription plan and optional school.
     *
     * @return array<string, mixed>
     */
    public static function buildPlanSnapshot(SubscriptionPlan $plan, ?School $school = null): array
    {
        $calc = self::calculate(
            (float) $plan->price,
            (float) ($plan->discount_percent ?? 0),
            $plan->price_after_discount !== null ? (float) $plan->price_after_discount : null,
            (bool) ($plan->vat_enabled ?? true),
            (float) ($plan->vat_rate ?? 15.0)
        );

        $toolkits = $plan->allowed_toolkit_keys;
        if (! is_array($toolkits)) {
            $toolkits = array_map(fn (SchoolToolkitKey $k) => $k->value, SchoolToolkitKey::cases());
        }

        return [
            'plan_id' => $plan->id,
            'name' => $plan->name,
            'billing_cycle' => $plan->billing_cycle?->value ?? (string) $plan->billing_cycle,
            'billing_cycle_label' => $plan->billing_cycle?->label() ?? 'سنوي',
            'max_students' => $plan->max_students,
            'ai_monthly_limit' => $plan->ai_monthly_limit,
            'allowed_toolkit_keys' => array_values($toolkits),
            'toolkits_count' => count($toolkits),
            'custom_features' => array_values($plan->custom_features ?? $plan->features ?? []),
            'education_type' => $school ? ($school->education_type?->value ?? (string) $school->education_type) : null,
            'education_type_label' => $school ? $school->educationTypeLabel() : null,
            'snapshotted_at' => now()->toIso8601String(),
            ...$calc,
        ];
    }
}
