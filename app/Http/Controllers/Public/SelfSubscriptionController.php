<?php

namespace App\Http\Controllers\Public;

use App\Enums\EducationType;
use App\Enums\InvoiceStatus;
use App\Enums\SchoolContractStatus;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\PreviewSelfSubscriptionContractRequest;
use App\Http\Requests\Public\StartStripeSubscriptionRequest;
use App\Models\DiscountCoupon;
use App\Models\PlatformInvoice;
use App\Models\PlatformSetting;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Notifications\ContractSignedNotification;
use App\Services\ContractTemplateService;
use App\Services\PlanPricingCalculator;
use App\Services\StripeCheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SelfSubscriptionController extends Controller
{
    public function show(Request $request, StripeCheckoutService $stripe): Response
    {
        $this->ensureCanManageSubscription($request->user());

        $plans = SubscriptionPlan::query()
            ->where('is_active', true)
            ->where('is_public', true)
            ->orderByDesc('is_featured')
            ->orderBy('price')
            ->get()
            ->map(function (SubscriptionPlan $p) {
                $snapshot = PlanPricingCalculator::buildPlanSnapshot($p);

                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'billing_cycle' => $snapshot['billing_cycle'],
                    'billing_cycle_label' => $snapshot['billing_cycle_label'],
                    'price_before_discount' => (float) $snapshot['price_before_discount'],
                    'discount_percent' => (float) $snapshot['discount_percent'],
                    'discount_amount' => (float) $snapshot['discount_amount'],
                    'net_amount' => (float) $snapshot['net_amount'],
                    'vat_enabled' => (bool) $snapshot['vat_enabled'],
                    'vat_rate' => (float) $snapshot['vat_rate'],
                    'vat_amount' => (float) $snapshot['vat_amount'],
                    'gross_amount' => (float) $snapshot['gross_amount'],
                    'max_students' => $snapshot['max_students'],
                    'ai_monthly_limit' => $snapshot['ai_monthly_limit'],
                    'allowed_toolkit_keys' => $snapshot['allowed_toolkit_keys'] ?? [],
                    'toolkits_count' => count($snapshot['allowed_toolkit_keys'] ?? []),
                    'custom_features' => $snapshot['custom_features'] ?? [],
                    'is_featured' => (bool) $p->is_featured,
                ];
            })
            ->values();

        $owner = User::where('role', UserRole::SUPER_ADMIN->value)
            ->whereNotNull('signature_data')
            ->first(['name', 'signature_data']);

        $allToolkits = collect(SchoolToolkitKey::cases())
            ->mapWithKeys(fn (SchoolToolkitKey $k) => [$k->value => $k->label()])
            ->all();

        $existingSchoolData = null;
        if ($request->user()->school_id) {
            $school = $request->user()->school()->with(['subscriptionPlan', 'scheduledPlan'])->first();
            if ($school) {
                $currentPrice = (float) ($school->subscription_price
                    ?? ($school->subscription_plan_snapshot['gross_amount'] ?? $school->subscriptionPlan?->price ?? 0));
                $currentToolkits = $school->subscription_plan_snapshot['allowed_toolkit_keys']
                    ?? $school->subscriptionPlan?->allowed_toolkit_keys
                    ?? [];
                $prorationCredit = $this->calculateRemainingCredit($school);

                $existingSchoolData = [
                    'id' => $school->id,
                    'name' => $school->name,
                    'stage' => $school->stage ?? 'ابتدائي',
                    'city' => $school->city ?? 'الرياض',
                    'education_type' => $school->education_type?->value ?? 'government',
                    'ministry_code' => $school->ministry_code ?? '',
                    'is_complex' => (bool) $school->is_complex,
                    'current_plan_id' => $school->subscription_plan_id,
                    'current_plan_name' => $school->subscriptionPlan?->name ?? ($school->subscription_plan_snapshot['name'] ?? null),
                    'current_plan_price' => $currentPrice,
                    'current_toolkit_keys' => is_array($currentToolkits) ? $currentToolkits : [],
                    'scheduled_plan_id' => $school->scheduled_plan_id,
                    'scheduled_plan_name' => $school->scheduledPlan?->name,
                    'scheduled_plan_effective_at' => $school->scheduled_plan_effective_at?->toDateString(),
                    'students_count' => $school->students()->count(),
                    'is_active' => $school->hasActiveAccess(),
                    'is_expired' => $school->isSubscriptionExpired(),
                    'is_trial' => (bool) $school->is_trial,
                    'ends_at' => $school->subscription_ends_at?->toDateString(),
                    'days_remaining' => $school->daysRemaining(),
                    'proration_credit' => $prorationCredit,
                ];
            }
        }

        return Inertia::render('Public/SubscribeWizard', [
            'plans' => $plans,
            'selectedPlanId' => $request->integer('plan') ?: ($plans->first()['id'] ?? null),
            'ownerSignature' => $owner?->signature_data,
            'ownerName' => $owner?->name ?? 'مالك المنصة',
            'stripeConfigured' => $stripe->isConfigured(),
            'toolkitLabels' => $allToolkits,
            'existingSchool' => $existingSchoolData,
            'user' => [
                'name' => $request->user()->name,
                'email' => $request->user()->email,
                'phone' => $request->user()->phone ?? '',
                'has_school' => (bool) $request->user()->school_id,
            ],
        ]);
    }

    public function previewContract(
        PreviewSelfSubscriptionContractRequest $request,
        ContractTemplateService $contracts
    ): JsonResponse {
        $this->ensureCanManageSubscription($request->user());

        $v = $request->validated();
        $plan = SubscriptionPlan::where('is_active', true)->findOrFail($v['subscription_plan_id']);
        $snapshot = $this->applyOptionalCoupon(PlanPricingCalculator::buildPlanSnapshot($plan), $plan->id, $v['coupon_code'] ?? null);

        $eduType = EducationType::from($v['education_type']);
        $template = $contracts->getDefaultTemplate();
        $rendered = $contracts->renderBody($template->body, [
            'name' => $v['school_name'],
            'education_type_label' => $eduType->label(),
            'stage' => $v['stage'],
            'city' => $v['city'],
            'principal_name' => $request->user()->name,
            'principal_email' => $request->user()->email,
        ], $snapshot);

        return response()->json([
            'rendered_body' => $rendered,
            'plan_snapshot' => $snapshot,
        ]);
    }

    public function startCheckout(
        StartStripeSubscriptionRequest $request,
        ContractTemplateService $contracts,
        StripeCheckoutService $stripe
    ): JsonResponse {
        $user = $request->user();
        $this->ensureCanManageSubscription($user);

        $v = $request->validated();
        $plan = SubscriptionPlan::where('is_active', true)->findOrFail($v['subscription_plan_id']);
        $snapshot = $this->applyOptionalCoupon(PlanPricingCalculator::buildPlanSnapshot($plan), $plan->id, $v['coupon_code'] ?? null);

        $eduType = EducationType::from($v['education_type']);
        $template = $contracts->getDefaultTemplate();
        $rendered = $contracts->renderBody($template->body, [
            'name' => $v['school_name'],
            'education_type_label' => $eduType->label(),
            'stage' => $v['stage'],
            'city' => $v['city'],
            'principal_name' => $user->name,
            'principal_email' => $user->email,
        ], $snapshot);

        [$school, $contract, $chargeAmount] = DB::transaction(function () use ($user, $v, $plan, $snapshot, $eduType, $template, $rendered, $request) {
            $existingSchool = $user->school_id ? School::with('subscriptionPlan')->find($user->school_id) : null;
            $prorationCredit = 0.0;

            if ($existingSchool) {
                // Existing school: Upgrade or Renewal on the SAME school (never orphan existing data!)
                $prorationCredit = $this->calculateRemainingCredit($existingSchool);
                $school = $existingSchool;
            } else {
                $isComplex = $request->boolean('is_complex', false);
                $school = School::create([
                    'name' => trim($v['school_name']),
                    'ministry_code' => ! empty($v['ministry_code']) ? trim((string) $v['ministry_code']) : null,
                    'is_complex' => $isComplex,
                    'email' => $user->email,
                    'phone' => $v['phone'] ?? $user->phone,
                    'stage' => $v['stage'],
                    'city' => $v['city'],
                    'education_type' => $eduType,
                    'is_active' => false,
                    'is_trial' => false,
                    'pending_payment_activation' => true,
                    'subscription_plan_id' => $plan->id,
                    'subscription_plan_snapshot' => $snapshot,
                    'subscription_price' => (float) ($snapshot['gross_amount'] ?? 0),
                    'ai_monthly_limit' => $snapshot['ai_monthly_limit'] ?? null,
                ]);

                if ($isComplex && ! empty($v['branches'])) {
                    $order = 1;
                    foreach ($v['branches'] as $branch) {
                        $branchName = trim((string) ($branch['name'] ?? ''));
                        if ($branchName === '') {
                            continue;
                        }
                        $school->branches()->create([
                            'name' => $branchName,
                            'ministry_code' => ! empty($branch['ministry_code']) ? trim((string) $branch['ministry_code']) : null,
                            'sort_order' => $order++,
                        ]);
                    }
                }
            }

            $grossAmount = (float) ($snapshot['gross_amount'] ?? 0);
            $payable = $prorationCredit > 0
                ? round(max(1.0, $grossAmount - $prorationCredit), 2)
                : $grossAmount;

            $snapshotWithProration = array_merge($snapshot, [
                'proration_credit' => $prorationCredit,
                'payable_amount' => $payable,
                'is_plan_change' => (bool) $existingSchool,
            ]);

            $contract = SchoolContract::create([
                'school_id' => $school->id,
                'subscription_plan_id' => $plan->id,
                'contract_template_id' => $template->id,
                'contract_number' => 'CNT-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                'token' => Str::random(48),
                'education_type' => $eduType->value,
                'education_type_label' => $eduType->label(),
                'principal_name' => $user->name,
                'principal_email' => $user->email,
                'principal_phone' => $v['phone'] ?? $user->phone,
                'plan_snapshot' => $snapshotWithProration,
                'rendered_body' => $rendered,
                'auto_activate_on_sign' => false,
                'status' => SchoolContractStatus::SIGNED,
                'signature_data' => $v['signature_data'],
                'signed_at' => now(),
                'signed_ip' => $request->ip(),
                'created_by' => $user->id,
            ]);

            return [$school, $contract, $payable];
        });

        if (! $stripe->isConfigured()) {
            DB::transaction(function () use ($contract) {
                $this->consumeCouponIfPresent($contract->plan_snapshot ?? []);
            });

            $superAdmins = User::where('role', UserRole::SUPER_ADMIN->value)->get();
            if ($superAdmins->isNotEmpty()) {
                Notification::send($superAdmins, new ContractSignedNotification($school->fresh(), $contract, false));
            }

            return response()->json([
                'message' => 'تم توثيق العقد وإرسال طلب الاشتراك بنجاح! سيتم مراجعة الطلب وتفعيل اشتراك مدرستك من قِبل إدارة المنصة قريباً.',
                'checkout_url' => null,
                'mode' => 'manual',
                'pending_owner_activation' => true,
                'contract_number' => $contract->contract_number,
            ]);
        }

        try {
            $successUrl = route('subscribe.stripe.success', [
                'contract' => $contract->token,
            ]).'&session_id={CHECKOUT_SESSION_ID}';

            $cancelUrl = route('subscribe.stripe.cancel', [
                'contract' => $contract->token,
            ]);

            $session = $stripe->createCheckoutSession(
                $plan->name,
                $school->name,
                (float) $chargeAmount,
                $user->email,
                $successUrl,
                $cancelUrl,
                [
                    'school_id' => $school->id,
                    'contract_id' => $contract->id,
                    'user_id' => $user->id,
                ]
            );

            $updatedSnapshot = $contract->plan_snapshot ?? [];
            $updatedSnapshot['stripe_session_id'] = $session['session_id'];
            $contract->update(['plan_snapshot' => $updatedSnapshot]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => $e->getMessage() ?: 'تعذر بدء عملية الدفع عبر Stripe.',
            ], 422);
        }

        return response()->json([
            'message' => 'تم توثيق العقد وجاري تحويلك لبوابة الدفع Stripe لإتمام الاشتراك.',
            'checkout_url' => $session['checkout_url'],
            'mode' => $session['mode'],
            'contract_number' => $contract->contract_number,
        ]);
    }

    public function stripeSuccess(Request $request, StripeCheckoutService $stripe): RedirectResponse
    {
        $user = $request->user();
        $this->ensureCanManageSubscription($user);

        if (! $stripe->isConfigured()) {
            return redirect()->route('subscribe.show')
                ->with('error', 'بوابة الدفع الإلكتروني غير مفعّلة حالياً. يتم تفعيل الاشتراكات من خلال إدارة المنصة فقط.');
        }

        $token = (string) $request->query('contract', '');
        $sessionId = (string) $request->query('session_id', '');

        $contract = SchoolContract::with('school')
            ->where('token', $token)
            ->where('created_by', $user->id)
            ->firstOrFail();

        $snapshot = $contract->plan_snapshot ?? [];
        $expectedSessionId = (string) ($snapshot['stripe_session_id'] ?? '');
        if ($expectedSessionId !== '' && ! hash_equals($expectedSessionId, $sessionId)) {
            return redirect()->route('subscribe.show')
                ->with('error', 'معرّف جلسة الدفع غير مطابق لهذا العقد.');
        }

        $chargedTotal = (float) ($snapshot['payable_amount'] ?? ($snapshot['gross_amount'] ?? 0));

        $verification = $stripe->verifySession(
            $sessionId,
            [
                'contract_id' => (string) $contract->id,
                'school_id' => (string) $contract->school_id,
                'user_id' => (string) $user->id,
            ],
            $chargedTotal
        );

        if (! $verification['paid']) {
            return redirect()->route('subscribe.show')
                ->with('error', 'لم يتم تأكيد الدفع عبر Stripe بعد. يرجى المحاولة مرة أخرى.');
        }

        $school = $contract->school;
        $alreadyInvoiced = PlatformInvoice::where('school_id', $school?->id)
            ->where('notes', 'like', "%{$contract->contract_number}%")
            ->exists();

        if ($school && (! $school->is_active || ! $alreadyInvoiced)) {
            $cycle = $snapshot['billing_cycle'] ?? 'annual';
            $endsAt = match ($cycle) {
                'monthly' => now()->addMonth()->toDateString(),
                'semi_annual' => now()->addMonths(6)->toDateString(),
                default => now()->addYear()->toDateString(),
            };

            $prorationCredit = (float) ($snapshot['proration_credit'] ?? 0);

            DB::transaction(function () use ($school, $contract, $user, $snapshot, $endsAt, $sessionId, $prorationCredit, $chargedTotal) {
                $this->consumeCouponIfPresent($snapshot);

                $school->update([
                    'is_active' => true,
                    'is_trial' => false,
                    'pending_payment_activation' => false,
                    'subscription_plan_id' => $contract->subscription_plan_id,
                    'subscription_plan_snapshot' => $snapshot,
                    'subscription_price' => (float) ($snapshot['gross_amount'] ?? 0),
                    'scheduled_plan_id' => null,
                    'scheduled_plan_effective_at' => null,
                    'data_purged_at' => null,
                    'subscription_starts_at' => now()->toDateString(),
                    'subscription_ends_at' => $endsAt,
                ]);

                if (! $user->isSuperAdmin() && $user->school_id === null) {
                    $user->forceFill([
                        'school_id' => $school->id,
                        'role' => UserRole::PRINCIPAL,
                        'signature_data' => $user->signature_data ?: $contract->signature_data,
                    ])->save();
                } elseif ($user->isPrincipal() && $user->school_id === $school->id && ! $user->signature_data) {
                    $user->forceFill(['signature_data' => $contract->signature_data])->save();
                }

                PlatformInvoice::create([
                    'invoice_number' => 'INV-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                    'school_id' => $school->id,
                    'plan_id' => $contract->subscription_plan_id,
                    'seller_name' => (string) PlatformSetting::getValue('seller_name', 'منصة مِدراك التعليمية'),
                    'seller_vat_number' => (string) PlatformSetting::getValue('seller_vat_number', ''),
                    'subtotal' => (float) ($snapshot['price_before_discount'] ?? 0),
                    'discount_amount' => (float) ($snapshot['discount_amount'] ?? 0) + $prorationCredit,
                    'vat_rate' => (float) ($snapshot['vat_rate'] ?? 0),
                    'vat_amount' => (float) ($snapshot['vat_amount'] ?? 0),
                    'total_amount' => $chargedTotal,
                    'status' => InvoiceStatus::PAID,
                    'issued_at' => now()->toDateString(),
                    'notes' => "دفع إلكتروني عبر Stripe ({$sessionId}) — عقد رقم {$contract->contract_number}"
                        . ($prorationCredit > 0 ? " (خصم رصيد الأيام المتبقية: {$prorationCredit} ر.س)" : ''),
                    'created_by' => $user->id,
                ]);
            });

            $superAdmins = User::where('role', UserRole::SUPER_ADMIN->value)->get();
            if ($superAdmins->isNotEmpty()) {
                Notification::send($superAdmins, new ContractSignedNotification($school->fresh(), $contract, true));
            }
        }

        return redirect()->route('principal.dashboard')
            ->with('success', 'تم الدفع بنجاح وتفعيل اشتراك مدرستك فوراً! مرحباً بك في منصة مِدراك.');
    }

    public function stripeCancel(): RedirectResponse
    {
        return redirect()->route('subscribe.show')
            ->with('error', 'تم إلغاء عملية الدفع. يمكنك المحاولة مرة أخرى في أي وقت.');
    }

    /**
     * Schedule a safe downgrade to a lower plan at the end of the current active billing period.
     * Preserves 100% of existing students & toolkit records (soft-lock only when effective).
     */
    public function scheduleDowngrade(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->ensureCanManageSubscription($user);

        if (! $user->school_id) {
            return response()->json(['message' => 'لا توجد مدرسة مرتبطة بحسابك حالياً.'], 422);
        }

        $v = $request->validate([
            'subscription_plan_id' => ['required', 'integer', 'exists:subscription_plans,id'],
        ]);

        $school = School::with('subscriptionPlan')->findOrFail($user->school_id);
        if (! $school->hasActiveAccess()) {
            return response()->json(['message' => 'اشتراك المدرسة منتهي بالفعل؛ يمكنك التجديد مباشرة بالباقة الجديدة.'], 422);
        }

        $targetPlan = SubscriptionPlan::where('is_active', true)->findOrFail($v['subscription_plan_id']);
        if ((int) $school->subscription_plan_id === (int) $targetPlan->id) {
            return response()->json(['message' => 'أنت مشترك بالفعل في هذه الباقة.'], 422);
        }

        $effectiveAt = $school->subscription_ends_at?->toDateString() ?? now()->addMonth()->toDateString();

        $school->update([
            'scheduled_plan_id' => $targetPlan->id,
            'scheduled_plan_effective_at' => $effectiveAt,
        ]);

        return response()->json([
            'message' => "تمت جدولة التحويل إلى باقة ({$targetPlan->name}) تلقائياً بتاريخ {$effectiveAt} مع الاحتفاظ الكامل بجميع بيانات المدرسة.",
            'scheduled_plan_id' => $targetPlan->id,
            'scheduled_plan_name' => $targetPlan->name,
            'scheduled_plan_effective_at' => $effectiveAt,
        ]);
    }

    public function cancelScheduledDowngrade(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->ensureCanManageSubscription($user);

        if (! $user->school_id) {
            return response()->json(['message' => 'لا توجد مدرسة مرتبطة بحسابك.'], 422);
        }

        $school = School::findOrFail($user->school_id);
        $school->update([
            'scheduled_plan_id' => null,
            'scheduled_plan_effective_at' => null,
        ]);

        return response()->json([
            'message' => 'تم إلغاء جدولة تغيير الباقة بنجاح، وستبقى مدرستك على باقتها الحالية.',
        ]);
    }

    /**
     * Calculate prorated remaining credit (SAR) for an active paid school upgrading mid-cycle.
     */
    private function calculateRemainingCredit(School $school): float
    {
        if (! $school->hasActiveAccess() || $school->is_trial || ! $school->subscription_ends_at) {
            return 0.0;
        }

        $currentPrice = (float) ($school->subscription_price
            ?? ($school->subscription_plan_snapshot['gross_amount'] ?? $school->subscriptionPlan?->price ?? 0));

        if ($currentPrice <= 0) {
            return 0.0;
        }

        $startsAt = $school->subscription_starts_at ?? $school->subscription_ends_at->copy()->subYear();
        $totalDays = max(1, (int) $startsAt->startOfDay()->diffInDays($school->subscription_ends_at->startOfDay()));
        $remainingDays = max(0, (int) now()->startOfDay()->diffInDays($school->subscription_ends_at->startOfDay(), false));

        if ($remainingDays <= 0) {
            return 0.0;
        }

        return round(min($currentPrice, ($remainingDays / $totalDays) * $currentPrice), 2);
    }

    /**
     * Apply an optional active discount coupon (linked to the plan or general) onto a frozen plan snapshot.
     *
     * @param  array<string, mixed>  $snapshot
     * @return array<string, mixed>
     */
    private function applyOptionalCoupon(array $snapshot, int $planId, ?string $rawCode): array
    {
        $code = strtoupper(trim((string) $rawCode));
        if ($code === '') {
            return $snapshot;
        }

        $coupon = DiscountCoupon::query()
            ->whereRaw('UPPER(code) = ?', [$code])
            ->where('is_active', true)
            ->where(function ($q) use ($planId) {
                $q->whereNull('subscription_plan_id')
                    ->orWhere('subscription_plan_id', $planId);
            })
            ->first();

        if (! $coupon) {
            return $snapshot;
        }

        if ($coupon->expires_at && $coupon->expires_at->isPast()) {
            return $snapshot;
        }

        if ($coupon->max_uses && $coupon->used_count >= $coupon->max_uses) {
            return $snapshot;
        }

        $baseNet = (float) ($snapshot['net_amount'] ?? 0);
        $extraDiscount = $coupon->calculateDiscount($baseNet, $planId);
        if ($extraDiscount <= 0) {
            return $snapshot;
        }

        $newNet = max(0, round($baseNet - $extraDiscount, 2));
        $vatEnabled = (bool) ($snapshot['vat_enabled'] ?? false);
        $vatRate = $vatEnabled ? (float) ($snapshot['vat_rate'] ?? 0) : 0.0;
        $newVat = $vatEnabled ? round($newNet * ($vatRate / 100), 2) : 0.0;
        $newGross = round($newNet + $newVat, 2);

        $snapshot['coupon_id'] = $coupon->id;
        $snapshot['coupon_code'] = $coupon->code;
        $snapshot['discount_amount'] = round((float) ($snapshot['discount_amount'] ?? 0) + $extraDiscount, 2);
        $snapshot['net_amount'] = $newNet;
        $snapshot['vat_amount'] = $newVat;
        $snapshot['gross_amount'] = $newGross;

        return $snapshot;
    }

    /**
     * Restrict subscription management for existing schools to their Principal only.
     */
    private function ensureCanManageSubscription(User $user): void
    {
        if ($user->school_id !== null && ! $user->isPrincipal()) {
            abort(403, 'إدارة اشتراك المدرسة مخصصة لمدير المدرسة فقط.');
        }
    }

    /**
     * Atomically increment coupon usage count inside a transaction.
     *
     * @param  array<string, mixed>  $snapshot
     */
    private function consumeCouponIfPresent(array $snapshot): void
    {
        $couponId = $snapshot['coupon_id'] ?? null;
        if (! $couponId) {
            return;
        }

        $coupon = DiscountCoupon::where('id', $couponId)->lockForUpdate()->first();
        if (! $coupon || ! $coupon->is_active) {
            return;
        }

        if ($coupon->max_uses && $coupon->used_count >= $coupon->max_uses) {
            return;
        }

        $coupon->increment('used_count');
    }
}
