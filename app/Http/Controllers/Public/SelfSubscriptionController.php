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

        return Inertia::render('Public/SubscribeWizard', [
            'plans' => $plans,
            'selectedPlanId' => $request->integer('plan') ?: ($plans->first()['id'] ?? null),
            'ownerSignature' => $owner?->signature_data,
            'ownerName' => $owner?->name ?? 'مالك المنصة',
            'stripeConfigured' => $stripe->isConfigured(),
            'toolkitLabels' => $allToolkits,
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

        [$school, $contract] = DB::transaction(function () use ($user, $v, $plan, $snapshot, $eduType, $template, $rendered, $request) {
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
                'plan_snapshot' => $snapshot,
                'rendered_body' => $rendered,
                'auto_activate_on_sign' => false,
                'status' => SchoolContractStatus::SIGNED,
                'signature_data' => $v['signature_data'],
                'signed_at' => now(),
                'signed_ip' => $request->ip(),
                'created_by' => $user->id,
            ]);

            return [$school, $contract];
        });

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
                (float) ($snapshot['gross_amount'] ?? 0),
                $user->email,
                $successUrl,
                $cancelUrl,
                [
                    'school_id' => $school->id,
                    'contract_id' => $contract->id,
                    'user_id' => $user->id,
                ]
            );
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
        $token = (string) $request->query('contract', '');
        $sessionId = (string) $request->query('session_id', '');

        $contract = SchoolContract::with('school')
            ->where('token', $token)
            ->where('created_by', $user->id)
            ->firstOrFail();

        $verification = $stripe->verifySession($sessionId);
        if (! $verification['paid']) {
            return redirect()->route('subscribe.show')
                ->with('error', 'لم يتم تأكيد الدفع عبر Stripe بعد. يرجى المحاولة مرة أخرى.');
        }

        $school = $contract->school;
        $snapshot = $contract->plan_snapshot ?? [];

        if ($school && ! $school->is_active) {
            $cycle = $snapshot['billing_cycle'] ?? 'annual';
            $endsAt = match ($cycle) {
                'monthly' => now()->addMonth()->toDateString(),
                'semi_annual' => now()->addMonths(6)->toDateString(),
                default => now()->addYear()->toDateString(),
            };

            DB::transaction(function () use ($school, $contract, $user, $snapshot, $endsAt, $sessionId) {
                $school->update([
                    'is_active' => true,
                    'is_trial' => false,
                    'pending_payment_activation' => false,
                    'subscription_starts_at' => now()->toDateString(),
                    'subscription_ends_at' => $endsAt,
                ]);

                if (! $user->isSuperAdmin()) {
                    $user->forceFill([
                        'school_id' => $school->id,
                        'role' => UserRole::PRINCIPAL,
                        'signature_data' => $user->signature_data ?: $contract->signature_data,
                    ])->save();
                }

                PlatformInvoice::create([
                    'invoice_number' => 'INV-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                    'school_id' => $school->id,
                    'plan_id' => $contract->subscription_plan_id,
                    'seller_name' => (string) PlatformSetting::getValue('seller_name', 'منصة مِدراك التعليمية'),
                    'seller_vat_number' => (string) PlatformSetting::getValue('seller_vat_number', ''),
                    'subtotal' => (float) ($snapshot['price_before_discount'] ?? 0),
                    'discount_amount' => (float) ($snapshot['discount_amount'] ?? 0),
                    'vat_rate' => (float) ($snapshot['vat_rate'] ?? 0),
                    'vat_amount' => (float) ($snapshot['vat_amount'] ?? 0),
                    'total_amount' => (float) ($snapshot['gross_amount'] ?? 0),
                    'status' => InvoiceStatus::PAID,
                    'issued_at' => now()->toDateString(),
                    'notes' => "دفع إلكتروني عبر Stripe ({$sessionId}) — عقد رقم {$contract->contract_number}",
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
        $extraDiscount = $coupon->discount_type === 'fixed'
            ? min($baseNet, (float) $coupon->discount_value)
            : round($baseNet * ((float) $coupon->discount_value / 100), 2);

        $newNet = max(0, round($baseNet - $extraDiscount, 2));
        $vatEnabled = (bool) ($snapshot['vat_enabled'] ?? false);
        $vatRate = $vatEnabled ? (float) ($snapshot['vat_rate'] ?? 0) : 0.0;
        $newVat = $vatEnabled ? round($newNet * ($vatRate / 100), 2) : 0.0;
        $newGross = round($newNet + $newVat, 2);

        $snapshot['coupon_code'] = $coupon->code;
        $snapshot['discount_amount'] = round((float) ($snapshot['discount_amount'] ?? 0) + $extraDiscount, 2);
        $snapshot['net_amount'] = $newNet;
        $snapshot['vat_amount'] = $newVat;
        $snapshot['gross_amount'] = $newGross;

        return $snapshot;
    }
}
