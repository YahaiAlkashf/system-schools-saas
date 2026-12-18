<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\BillingCycle;
use App\Enums\SchoolToolkitKey;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\SaveDynamicPlanRequest;
use App\Models\SubscriptionPlan;
use App\Services\PlanPricingCalculator;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Plans', [
            'billingCycles' => collect(BillingCycle::cases())->map(fn (BillingCycle $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'toolkits' => collect(SchoolToolkitKey::cases())->map(fn (SchoolToolkitKey $k) => [
                'key' => $k->value,
                'label' => $k->label(),
                'description' => $k->description(),
                'icon' => $k->icon(),
            ])->values(),
        ]);
    }

    public function data(): JsonResponse
    {
        $plans = SubscriptionPlan::latest('id')->get()->map(fn (SubscriptionPlan $p) => $this->formatPlan($p));

        return response()->json([
            'plans' => $plans,
            'stats' => [
                'total' => $plans->count(),
                'active' => $plans->where('is_active', true)->count(),
                'public' => $plans->where('is_public', true)->count(),
            ],
        ]);
    }

    public function store(SaveDynamicPlanRequest $request): JsonResponse
    {
        $payload = $this->buildPlanPayload($request->validated());
        $plan = SubscriptionPlan::create($payload);

        return response()->json([
            'message' => "تم إنشاء الباقة ({$plan->name}) بنجاح.",
            'plan' => $this->formatPlan($plan),
        ], 201);
    }

    public function update(SaveDynamicPlanRequest $request, SubscriptionPlan $plan): JsonResponse
    {
        $payload = $this->buildPlanPayload($request->validated());
        $plan->update($payload);

        return response()->json([
            'message' => "تم تحديث الباقة ({$plan->name}) بنجاح. الاشتراكات والعقود السابقة تبقى محفوظة بالنسخة المجمدة (Snapshot).",
            'plan' => $this->formatPlan($plan->fresh()),
        ]);
    }

    public function toggle(SubscriptionPlan $plan): JsonResponse
    {
        $plan->update(['is_active' => ! $plan->is_active]);

        return response()->json([
            'message' => $plan->is_active ? 'تم تفعيل الباقة.' : 'تم إيقاف الباقة.',
            'plan' => $this->formatPlan($plan->fresh()),
        ]);
    }

    public function duplicate(SubscriptionPlan $plan): JsonResponse
    {
        $copy = $plan->replicate();
        $copy->name = $plan->name . ' (نسخة)';
        $copy->is_active = false;
        $copy->save();

        return response()->json([
            'message' => "تم نسخ الباقة كباقة جديدة ({$copy->name}).",
            'plan' => $this->formatPlan($copy),
        ], 201);
    }

    public function destroy(SubscriptionPlan $plan): JsonResponse
    {
        $plan->delete();

        return response()->json(['message' => 'تم حذف الباقة.']);
    }

    /**
     * @param  array<string, mixed>  $v
     * @return array<string, mixed>
     */
    private function buildPlanPayload(array $v): array
    {
        $hasDiscount = (bool) ($v['has_discount'] ?? false);
        $priceAfterInput = ($hasDiscount && isset($v['price_after_discount']) && $v['price_after_discount'] !== '')
            ? (float) $v['price_after_discount']
            : null;
        $discPctInput = $hasDiscount ? (float) ($v['discount_percent'] ?? 0) : 0.0;

        $calc = PlanPricingCalculator::calculate(
            (float) $v['price'],
            $discPctInput,
            $priceAfterInput,
            (bool) $v['vat_enabled'],
            (float) ($v['vat_rate'] ?? 15.0),
            $hasDiscount
        );

        $customFeatures = collect($v['custom_features'] ?? [])
            ->map(fn ($f) => trim((string) $f))
            ->filter()
            ->values()
            ->all();

        return [
            'name' => trim($v['name']),
            'billing_cycle' => $v['billing_cycle'],
            'price' => $calc['price_before_discount'],
            'discount_percent' => $calc['discount_percent'],
            'price_after_discount' => $calc['price_after_discount'],
            'vat_enabled' => $calc['vat_enabled'],
            'vat_rate' => $calc['vat_rate'],
            'max_students' => isset($v['max_students']) && $v['max_students'] !== '' ? (int) $v['max_students'] : null,
            'ai_monthly_limit' => isset($v['ai_monthly_limit']) && $v['ai_monthly_limit'] !== '' ? (int) $v['ai_monthly_limit'] : null,
            'allowed_toolkit_keys' => array_values(array_unique($v['allowed_toolkit_keys'])),
            'custom_features' => $customFeatures,
            'features' => $customFeatures,
            'is_active' => (bool) ($v['is_active'] ?? true),
            'is_public' => (bool) ($v['is_public'] ?? true),
            'is_featured' => (bool) ($v['is_featured'] ?? false),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPlan(SubscriptionPlan $p): array
    {
        $calc = PlanPricingCalculator::calculate(
            (float) $p->price,
            (float) ($p->discount_percent ?? 0),
            $p->price_after_discount !== null ? (float) $p->price_after_discount : null,
            (bool) ($p->vat_enabled ?? true),
            (float) ($p->vat_rate ?? 15.0)
        );

        $toolkits = is_array($p->allowed_toolkit_keys)
            ? array_values($p->allowed_toolkit_keys)
            : array_map(fn (SchoolToolkitKey $k) => $k->value, SchoolToolkitKey::cases());

        return [
            'id' => $p->id,
            'name' => $p->name,
            'billing_cycle' => $p->billing_cycle->value,
            'billing_cycle_label' => $p->billing_cycle->label(),
            'max_students' => $p->max_students,
            'ai_monthly_limit' => $p->ai_monthly_limit,
            'allowed_toolkit_keys' => $toolkits,
            'toolkits_count' => count($toolkits),
            'custom_features' => array_values($p->custom_features ?? $p->features ?? []),
            'is_active' => (bool) $p->is_active,
            'is_public' => (bool) ($p->is_public ?? true),
            'is_featured' => (bool) $p->is_featured,
            ...$calc,
        ];
    }
}
