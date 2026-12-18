<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\BillingCycle;
use App\Enums\CouponDiscountType;
use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\StoreDiscountCouponRequest;
use App\Http\Requests\SuperAdmin\StorePlatformAffiliateRequest;
use App\Http\Requests\SuperAdmin\StorePlatformInvoiceRequest;
use App\Http\Requests\SuperAdmin\StoreSubscriptionPlanRequest;
use App\Models\DiscountCoupon;
use App\Models\PlatformAffiliate;
use App\Models\PlatformInvoice;
use App\Models\School;
use App\Models\SubscriptionPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CommerceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Commerce', [
            'schools' => School::orderBy('name')->get(['id', 'name', 'city']),
            'billingCycles' => collect(BillingCycle::cases())->map(fn (BillingCycle $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'discountTypes' => collect(CouponDiscountType::cases())->map(fn (CouponDiscountType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'invoiceStatuses' => collect(InvoiceStatus::cases())->map(fn (InvoiceStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(): JsonResponse
    {
        $plans = SubscriptionPlan::latest('id')->get()->map(fn (SubscriptionPlan $p) => [
            'id' => $p->id,
            'name' => $p->name,
            'billing_cycle' => $p->billing_cycle->value,
            'billing_cycle_label' => $p->billing_cycle->label(),
            'price' => (float) $p->price,
            'max_students' => $p->max_students,
            'ai_monthly_limit' => (int) ($p->ai_monthly_limit ?? 50),
            'features' => $p->features ?? [],
            'is_featured' => $p->is_featured,
            'is_active' => $p->is_active,
        ]);

        $coupons = DiscountCoupon::with('plan:id,name')->latest('id')->get()->map(fn (DiscountCoupon $c) => [
            'id' => $c->id,
            'subscription_plan_id' => $c->subscription_plan_id,
            'plan_name' => $c->plan?->name ?? 'جميع الباقات',
            'code' => $c->code,
            'discount_type' => $c->discount_type->value,
            'discount_type_label' => $c->discount_type->label(),
            'discount_value' => (float) $c->discount_value,
            'max_uses' => $c->max_uses,
            'used_count' => $c->used_count,
            'expires_at' => $c->expires_at?->toDateString(),
            'is_active' => $c->is_active,
        ]);

        $affiliates = PlatformAffiliate::latest('id')->get()->map(fn (PlatformAffiliate $a) => [
            'id' => $a->id,
            'name' => $a->name,
            'phone' => $a->phone ?? '',
            'email' => $a->email ?? '',
            'referral_code' => $a->referral_code,
            'commission_pct' => (float) $a->commission_pct,
            'referrals_count' => $a->referrals_count,
            'total_earned' => (float) $a->total_earned,
            'total_paid' => (float) $a->total_paid,
            'is_active' => $a->is_active,
        ]);

        $invoices = PlatformInvoice::with(['school:id,name,city', 'plan:id,name', 'coupon:id,code', 'affiliate:id,name,referral_code'])
            ->latest('id')
            ->get()
            ->map(fn (PlatformInvoice $inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'school_name' => $inv->school?->name ?? '—',
                'school_city' => $inv->school?->city ?? '',
                'plan_name' => $inv->plan?->name ?? 'اشتراك مخصص',
                'coupon_code' => $inv->coupon?->code ?? '',
                'affiliate_name' => $inv->affiliate?->name ?? '',
                'seller_name' => $inv->seller_name,
                'seller_vat_number' => $inv->seller_vat_number,
                'subtotal' => (float) $inv->subtotal,
                'discount_amount' => (float) $inv->discount_amount,
                'vat_rate' => (float) $inv->vat_rate,
                'vat_amount' => (float) $inv->vat_amount,
                'total_amount' => (float) $inv->total_amount,
                'status' => $inv->status->value,
                'status_label' => $inv->status->label(),
                'issued_at' => $inv->issued_at?->toDateString(),
                'zatca_qr_base64' => $inv->zatcaQrBase64(),
                'notes' => $inv->notes ?? '',
            ]);

        $paidTotal = (float) $invoices->where('status', InvoiceStatus::PAID->value)->sum('total_amount');
        $vatCollected = (float) $invoices->where('status', InvoiceStatus::PAID->value)->sum('vat_amount');

        return response()->json([
            'summary' => [
                'active_plans' => $plans->where('is_active', true)->count(),
                'active_coupons' => $coupons->where('is_active', true)->count(),
                'paid_revenue' => round($paidTotal, 2),
                'vat_collected' => round($vatCollected, 2),
                'affiliates_count' => $affiliates->count(),
            ],
            'plans' => $plans,
            'coupons' => $coupons,
            'affiliates' => $affiliates,
            'invoices' => $invoices,
        ]);
    }

    public function seedPlans(): JsonResponse
    {
        $defaults = [
            [
                'name' => 'الباقة الأساسية (شهرية)',
                'billing_cycle' => BillingCycle::MONTHLY,
                'price' => 299,
                'max_students' => 500,
                'ai_monthly_limit' => 30,
                'features' => ['لوحة مدير المدرسة + 88 نموذجاً رسمياً', 'الجدول المدرسي والانتظار الذكي', '30 طلباً شهرياً للذكاء الاصطناعي (Gemini)'],
                'is_featured' => false,
            ],
            [
                'name' => 'الباقة المتكاملة (سنوية — الأكثر طلباً)',
                'billing_cycle' => BillingCycle::ANNUAL,
                'price' => 2499,
                'max_students' => 2500,
                'ai_monthly_limit' => 300,
                'features' => ['جميع الأدوار (مدير، وكيل، موجه، مساعد إداري)', 'التميز المؤسسي ETEC + الاختبارات OMR/QR', 'الميزانية وجرد العُهد QR + الموارد البشرية', '300 طلب شهرياً للذكاء الاصطناعي (Gemini)'],
                'is_featured' => true,
            ],
            [
                'name' => 'باقة المجمعات والمدارس الأهلية (نصف سنوية)',
                'billing_cycle' => BillingCycle::SEMI_ANNUAL,
                'price' => 1499,
                'max_students' => 1500,
                'ai_monthly_limit' => 120,
                'features' => ['دعم المسارات (حكومي / أهلي / عالمي)', 'بوابة المناهج + قاعة التدريب + الاجتماعات', '120 طلباً شهرياً للذكاء الاصطناعي (Gemini)'],
                'is_featured' => false,
            ],
        ];

        $created = 0;
        foreach ($defaults as $row) {
            if (! SubscriptionPlan::where('name', $row['name'])->exists()) {
                SubscriptionPlan::create(array_merge($row, ['is_active' => true]));
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0 ? "تمت تهيئة {$created} باقات اشتراك قياسية بنجاح." : 'الباقات القياسية موجودة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function storePlan(StoreSubscriptionPlanRequest $request): JsonResponse
    {
        $v = $request->validated();
        $plan = SubscriptionPlan::create([
            'name' => trim($v['name']),
            'billing_cycle' => $v['billing_cycle'],
            'price' => $v['price'],
            'max_students' => $v['max_students'],
            'ai_monthly_limit' => (int) ($v['ai_monthly_limit'] ?? 50),
            'features' => $v['features'] ?? [],
            'is_featured' => (bool) ($v['is_featured'] ?? false),
            'is_active' => (bool) ($v['is_active'] ?? true),
        ]);

        return response()->json(['message' => 'تم حفظ الباقة بنجاح.', 'plan' => ['id' => $plan->id]], 201);
    }

    public function destroyPlan(SubscriptionPlan $plan): JsonResponse
    {
        $plan->delete();

        return response()->json(['message' => 'تم حذف الباقة.']);
    }

    public function storeCoupon(StoreDiscountCouponRequest $request): JsonResponse
    {
        $v = $request->validated();
        $coupon = DiscountCoupon::create([
            'subscription_plan_id' => $v['subscription_plan_id'] ?? null,
            'code' => strtoupper(trim($v['code'])),
            'discount_type' => $v['discount_type'],
            'discount_value' => $v['discount_value'],
            'max_uses' => $v['max_uses'],
            'expires_at' => $v['expires_at'] ?? null,
            'is_active' => true,
        ]);

        return response()->json(['message' => 'تم إنشاء كود الخصم بنجاح.', 'coupon' => ['id' => $coupon->id]], 201);
    }

    public function toggleCoupon(DiscountCoupon $coupon): JsonResponse
    {
        $coupon->update(['is_active' => ! $coupon->is_active]);

        return response()->json(['message' => 'تم تحديث حالة الكوبون.', 'is_active' => $coupon->fresh()->is_active]);
    }

    public function destroyCoupon(DiscountCoupon $coupon): JsonResponse
    {
        $coupon->delete();

        return response()->json(['message' => 'تم حذف كود الخصم.']);
    }

    public function storeAffiliate(StorePlatformAffiliateRequest $request): JsonResponse
    {
        $v = $request->validated();
        $aff = PlatformAffiliate::create([
            'name' => trim($v['name']),
            'phone' => $v['phone'] ?? null,
            'email' => $v['email'] ?? null,
            'referral_code' => strtoupper(trim($v['referral_code'])),
            'commission_pct' => $v['commission_pct'],
            'is_active' => true,
        ]);

        return response()->json(['message' => 'تم تسجيل المسوّق بالعمولة بنجاح.', 'affiliate' => ['id' => $aff->id]], 201);
    }

    public function destroyAffiliate(PlatformAffiliate $affiliate): JsonResponse
    {
        $affiliate->delete();

        return response()->json(['message' => 'تم حذف المسوّق.']);
    }

    public function storeInvoice(StorePlatformInvoiceRequest $request): JsonResponse
    {
        $v = $request->validated();
        $subtotal = (float) $v['subtotal'];
        $discountAmount = 0.0;
        $coupon = null;

        if (! empty($v['coupon_code'])) {
            $coupon = DiscountCoupon::where('code', strtoupper(trim($v['coupon_code'])))->first();
            if ($coupon) {
                $discountAmount = $coupon->calculateDiscount($subtotal);
                if ($discountAmount > 0) {
                    $coupon->increment('used_count');
                }
            }
        }

        $taxable = max(0.0, round($subtotal - $discountAmount, 2));
        $vatRate = (float) ($v['vat_rate'] ?? 15.0);
        $vatAmount = round($taxable * ($vatRate / 100), 2);
        $total = round($taxable + $vatAmount, 2);

        $affiliate = null;
        if (! empty($v['affiliate_code'])) {
            $affiliate = PlatformAffiliate::where('referral_code', strtoupper(trim($v['affiliate_code'])))
                ->where('is_active', true)
                ->first();
            if ($affiliate) {
                $commission = round($taxable * ((float) $affiliate->commission_pct / 100), 2);
                $affiliate->increment('referrals_count');
                $affiliate->increment('total_earned', $commission);
            }
        }

        $seq = PlatformInvoice::withTrashed()->count() + 1;
        $invNumber = sprintf('INV-%s-%04d', now()->format('Y'), $seq);

        $invoice = PlatformInvoice::create([
            'invoice_number' => $invNumber,
            'school_id' => $v['school_id'],
            'plan_id' => $v['plan_id'] ?? null,
            'coupon_id' => $coupon?->id,
            'affiliate_id' => $affiliate?->id,
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'vat_rate' => $vatRate,
            'vat_amount' => $vatAmount,
            'total_amount' => $total,
            'status' => $v['status'] ?? InvoiceStatus::ISSUED,
            'issued_at' => $v['issued_at'] ?? now()->toDateString(),
            'notes' => $v['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => "تم إصدار الفاتورة الضريبية {$invoice->invoice_number} بنجاح.",
            'invoice' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'discount_amount' => (float) $invoice->discount_amount,
                'vat_amount' => (float) $invoice->vat_amount,
                'total_amount' => (float) $invoice->total_amount,
                'zatca_qr_base64' => $invoice->zatcaQrBase64(),
            ],
        ], 201);
    }

    public function updateInvoiceStatus(Request $request, PlatformInvoice $invoice): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:draft,issued,paid,cancelled'],
        ]);

        $invoice->update(['status' => $validated['status']]);

        return response()->json(['message' => 'تم تحديث حالة الفاتورة الضريبية.']);
    }

    public function destroyInvoice(PlatformInvoice $invoice): JsonResponse
    {
        $invoice->delete();

        return response()->json(['message' => 'تم حذف الفاتورة.']);
    }

    public function exportInvoicesCsv(): StreamedResponse
    {
        $rows = PlatformInvoice::with('school:id,name')->latest('id')->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['رقم الفاتورة', 'المدرسة', 'المبلغ قبل الضريبة', 'الخصم', 'ضريبة 15%', 'الإجمالي شامل الضريبة', 'الحالة', 'تاريخ الإصدار']);

            foreach ($rows as $inv) {
                fputcsv($out, [
                    $inv->invoice_number,
                    $inv->school?->name ?? '',
                    $inv->subtotal,
                    $inv->discount_amount,
                    $inv->vat_amount,
                    $inv->total_amount,
                    $inv->status->label(),
                    $inv->issued_at?->toDateString() ?? '',
                ]);
            }

            fclose($out);
        }, 'zatca-platform-invoices-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
