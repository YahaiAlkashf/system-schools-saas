<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\BillingCycle;
use App\Enums\EducationType;
use App\Enums\InvoiceStatus;
use App\Enums\SchoolToolkitKey;
use App\Enums\TrialDurationUnit;
use App\Enums\UserRole;
use App\Models\PlatformInvoice;
use App\Models\PlatformOwnerExpense;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\SchoolToolkitSetting;
use App\Models\Student;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Services\PlanPricingCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperAdminUpgradeTest extends TestCase
{
    use RefreshDatabase;

    private function makeSuperAdmin(): User
    {
        return User::factory()->create([
            'school_id' => null,
            'role' => UserRole::SUPER_ADMIN,
        ]);
    }

    public function test_discount_and_vat_calculation_order_and_validation(): void
    {
        // Discount FIRST (1000 - 20% = 800), THEN VAT (800 * 15% = 120), gross = 920
        $calc = PlanPricingCalculator::calculate(1000, 20, null, true, 15, true);
        $this->assertSame(800.0, $calc['net_amount']);
        $this->assertSame(120.0, $calc['vat_amount']);
        $this->assertSame(920.0, $calc['gross_amount']);

        $admin = $this->makeSuperAdmin();

        // Reject plan where price_after_discount >= price when discount enabled
        $this->actingAs($admin)
            ->postJson('/super-admin/plans', [
                'name' => 'باقة خاطئة',
                'billing_cycle' => BillingCycle::ANNUAL->value,
                'price' => 1000,
                'has_discount' => true,
                'discount_percent' => 0,
                'price_after_discount' => 1000,
                'vat_enabled' => true,
                'vat_rate' => 15,
                'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            ])
            ->assertStatus(422);

        // Valid plan saves cleanly
        $this->actingAs($admin)
            ->postJson('/super-admin/plans', [
                'name' => 'باقة التميز',
                'billing_cycle' => BillingCycle::ANNUAL->value,
                'price' => 1000,
                'has_discount' => true,
                'discount_percent' => 20,
                'price_after_discount' => 800,
                'vat_enabled' => true,
                'vat_rate' => 15,
                'max_students' => null,
                'ai_monthly_limit' => 250,
                'allowed_toolkit_keys' => [
                    SchoolToolkitKey::LEADERSHIP->value,
                    SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value,
                ],
                'custom_features' => ['دعم فني أولوية'],
            ])
            ->assertCreated()
            ->assertJsonPath('plan.gross_amount', 920)
            ->assertJsonPath('plan.toolkits_count', 2);
    }

    public function test_education_type_validation_filter_csv_export_and_snapshot_freezing(): void
    {
        $admin = $this->makeSuperAdmin();

        $plan = SubscriptionPlan::create([
            'name' => 'باقة المدارس',
            'billing_cycle' => BillingCycle::ANNUAL,
            'price' => 1000,
            'discount_percent' => 0,
            'price_after_discount' => 1000,
            'vat_enabled' => true,
            'vat_rate' => 15,
            'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            'custom_features' => ['بند أصلي'],
            'is_active' => true,
        ]);

        // Reject invalid education_type
        $this->actingAs($admin)
            ->postJson('/super-admin/schools/wizard', [
                'name' => 'مدرسة اختبار غير صالحة',
                'education_type' => 'unknown_type',
                'principal_email' => 'bad@example.test',
                'subscription_plan_id' => $plan->id,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['education_type']);

        // Create school via wizard (private = أهلي)
        $wizRes = $this->actingAs($admin)
            ->postJson('/super-admin/schools/wizard', [
                'name' => 'مدارس النخبة الأهلية',
                'education_type' => EducationType::PRIVATE->value,
                'stage' => 'ثانوي',
                'city' => 'جدة',
                'principal_name' => 'أ. خالد السلمي',
                'principal_email' => 'khaled.elite@example.test',
                'principal_phone' => '0551112233',
                'subscription_plan_id' => $plan->id,
                'auto_activate_on_sign' => true,
            ])
            ->assertCreated();

        $schoolId = $wizRes->json('school.id');
        $contractId = $wizRes->json('contract.id');
        $token = $wizRes->json('contract.token');

        $contract = SchoolContract::findOrFail($contractId);
        $this->assertStringContainsString('أهلي', $contract->rendered_body);
        $this->assertSame(1150.0, (float) $contract->plan_snapshot['gross_amount']);

        // Filter schools by education_type
        $this->actingAs($admin)
            ->getJson('/super-admin/schools?education_type=private')
            ->assertOk()
            ->assertJsonPath('schools.total', 1);

        $this->actingAs($admin)
            ->getJson('/super-admin/schools?education_type=international')
            ->assertOk()
            ->assertJsonPath('schools.total', 0);

        // CSV export contains education_type column & Arabic value
        $csvRes = $this->actingAs($admin)->get('/super-admin/schools/export')->assertOk();
        $csvContent = $csvRes->streamedContent();
        $this->assertStringContainsString('نوع التعليم', $csvContent);
        $this->assertStringContainsString('أهلي', $csvContent);

        // Modify plan & contract template later
        $this->actingAs($admin)
            ->putJson("/super-admin/plans/{$plan->id}", [
                'name' => 'باقة معدّلة لاحقاً',
                'billing_cycle' => BillingCycle::ANNUAL->value,
                'price' => 5000,
                'has_discount' => false,
                'vat_enabled' => true,
                'vat_rate' => 15,
                'allowed_toolkit_keys' => [SchoolToolkitKey::STUDENT_AFFAIRS->value],
            ])
            ->assertOk();

        $this->actingAs($admin)
            ->putJson('/super-admin/contracts/template', [
                'name' => 'مسودة معدّلة',
                'body' => 'نص عقد جديد كلياً {{SCHOOL_NAME}}',
            ])
            ->assertOk();

        // Snapshot MUST remain completely unchanged!
        $contract->refresh();
        $this->assertSame(1150.0, (float) $contract->plan_snapshot['gross_amount']);
        $this->assertStringContainsString('أهلي', $contract->rendered_body);
        $this->assertStringNotContainsString('نص عقد جديد كلياً', $contract->rendered_body);

        // Principal signs contract -> auto activates + notifies SuperAdmin
        $this->postJson("/contracts/sign/{$token}", [
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])
            ->assertOk()
            ->assertJsonPath('activated', true);

        $school = School::findOrFail($schoolId);
        $this->assertTrue($school->is_active);
        $this->assertSame(1, $admin->fresh()->unreadNotifications()->count());

        // Re-signing MUST be rejected
        $this->postJson("/contracts/sign/{$token}", [
            'signature_data' => 'data:image/png;base64,abc',
        ])->assertStatus(422);
    }

    public function test_wizard_without_auto_activate_leaves_school_pending_payment(): void
    {
        $admin = $this->makeSuperAdmin();
        $plan = SubscriptionPlan::create([
            'name' => 'باقة أساسية',
            'billing_cycle' => BillingCycle::MONTHLY,
            'price' => 300,
            'vat_enabled' => false,
            'vat_rate' => 0,
            'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            'is_active' => true,
        ]);

        $wiz = $this->actingAs($admin)
            ->postJson('/super-admin/schools/wizard', [
                'name' => 'مدرسة الانتظار العالمية',
                'education_type' => EducationType::INTERNATIONAL->value,
                'principal_email' => 'wait@example.test',
                'subscription_plan_id' => $plan->id,
                'auto_activate_on_sign' => false,
            ])
            ->assertCreated();

        $schoolId = $wiz->json('school.id');
        $contractId = $wiz->json('contract.id');
        $token = $wiz->json('contract.token');

        $this->postJson("/contracts/sign/{$token}", [
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])
            ->assertOk()
            ->assertJsonPath('activated', false);

        $school = School::findOrFail($schoolId);
        $this->assertFalse($school->is_active);
        $this->assertTrue($school->pending_payment_activation);

        // SuperAdmin manually activates after payment confirmation
        $this->actingAs($admin)
            ->postJson("/super-admin/contracts/{$contractId}/activate")
            ->assertOk();

        $this->assertTrue($school->fresh()->is_active);
        $this->assertFalse($school->fresh()->pending_payment_activation);
    }

    public function test_flexible_trial_duration_demo_isolation_and_expiry(): void
    {
        $admin = $this->makeSuperAdmin();
        $plan = SubscriptionPlan::create([
            'name' => 'باقة الديمو',
            'billing_cycle' => BillingCycle::ANNUAL,
            'price' => 1500,
            'vat_enabled' => true,
            'vat_rate' => 15,
            'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->postJson('/super-admin/trials', [
                'school_name' => 'مدرسة تجربة 24 ساعة',
                'education_type' => EducationType::GOVERNMENT->value,
                'subscription_plan_id' => $plan->id,
                'principal_name' => 'مدير التجربة',
                'principal_email' => 'trial24@example.test',
                'principal_password' => '12345678',
                'duration_value' => 24,
                'duration_unit' => TrialDurationUnit::HOUR->value,
            ])
            ->assertCreated();

        $school = School::where('name', 'مدرسة تجربة 24 ساعة')->firstOrFail();
        $this->assertTrue($school->is_trial);
        $this->assertNotNull($school->trial_ends_at);
        $this->assertGreaterThan(0, Student::where('school_id', $school->id)->count());

        // Simulate expiry in the past
        $school->update(['trial_ends_at' => now()->subMinute()]);
        $this->assertTrue($school->fresh()->isSubscriptionExpired());
    }

    public function test_toolkit_middleware_blocks_toolkit_not_in_plan_snapshot(): void
    {
        $school = School::create([
            'name' => 'مدرسة باقة محدودة',
            'education_type' => EducationType::PRIVATE->value,
            'is_active' => true,
            'subscription_plan_snapshot' => [
                'name' => 'باقة محدودة',
                'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value], // educational_affairs NOT included!
            ],
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);

        // Even if enabled in school_toolkit_settings, plan snapshot takes precedence!
        SchoolToolkitSetting::create([
            'school_id' => $school->id,
            'toolkit_key' => SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value,
            'is_enabled' => true,
            'allowed_roles' => [UserRole::VICE_PRINCIPAL->value],
            'allowed_user_ids' => [],
        ]);

        $this->actingAs($vp)
            ->get('/vice-principal/timetable')
            ->assertForbidden();
    }

    public function test_sales_analytics_endpoint_supports_weekly_monthly_annual(): void
    {
        $admin = $this->makeSuperAdmin();
        $school = School::create(['name' => 'مدرسة المبيعات', 'is_active' => true]);

        PlatformInvoice::create([
            'invoice_number' => 'INV-TEST-01',
            'school_id' => $school->id,
            'seller_name' => 'منصة مِدراك',
            'seller_vat_number' => '300000000000003',
            'subtotal' => 1000,
            'discount_amount' => 0,
            'vat_rate' => 15,
            'vat_amount' => 150,
            'total_amount' => 1150,
            'status' => InvoiceStatus::PAID,
            'issued_at' => now()->toDateString(),
        ]);

        PlatformOwnerExpense::create([
            'title' => 'سيرفر',
            'category' => 'opex_monthly',
            'amount' => 150,
            'billing_cycle' => 'monthly',
            'expense_date' => now()->toDateString(),
        ]);

        $this->actingAs($admin)->get('/super-admin/sales-analytics')->assertOk();

        foreach (['weekly', 'monthly', 'annual'] as $period) {
            $this->actingAs($admin)
                ->getJson("/super-admin/sales-analytics/data?period={$period}")
                ->assertOk()
                ->assertJsonPath('period', $period)
                ->assertJsonPath('summary.sales_count', 1)
                ->assertJsonPath('summary.net_profit', 1000);
        }
    }

    public function test_wizard_accepts_principal_national_id_and_coupon_links_to_plan(): void
    {
        $admin = $this->makeSuperAdmin();
        $planA = SubscriptionPlan::create([
            'name' => 'باقة أ',
            'billing_cycle' => BillingCycle::ANNUAL,
            'price' => 1000,
            'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            'is_active' => true,
        ]);
        $planB = SubscriptionPlan::create([
            'name' => 'باقة ب',
            'billing_cycle' => BillingCycle::ANNUAL,
            'price' => 2000,
            'allowed_toolkit_keys' => [SchoolToolkitKey::LEADERSHIP->value],
            'is_active' => true,
        ]);

        // Wizard accepts Arabic-Indic national ID instead of email
        $this->actingAs($admin)
            ->postJson('/super-admin/schools/wizard', [
                'name' => 'مدرسة الهوية الوطنية',
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'المرحلة المتوسطة',
                'principal_email' => '١٠٥٥٦٦٧٧٨٨',
                'subscription_plan_id' => $planA->id,
            ])
            ->assertCreated();

        $this->assertDatabaseHas('users', [
            'national_id' => '1055667788',
            'role' => UserRole::PRINCIPAL->value,
        ]);

        // Coupon linked to planA only
        $this->actingAs($admin)
            ->postJson('/super-admin/commerce/coupons', [
                'subscription_plan_id' => $planA->id,
                'code' => 'PLANA20',
                'discount_type' => 'percentage',
                'discount_value' => 20,
                'max_uses' => 10,
            ])
            ->assertCreated();

        $coupon = \App\Models\DiscountCoupon::where('code', 'PLANA20')->firstOrFail();
        $this->assertSame(200.0, $coupon->calculateDiscount(1000, $planA->id));
        $this->assertSame(0.0, $coupon->calculateDiscount(2000, $planB->id));
    }

    public function test_super_admin_signature_and_trial_login_no_403(): void
    {
        $admin = $this->makeSuperAdmin();
        $fakeSig = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        $this->actingAs($admin)->get('/super-admin/signature')->assertOk();
        $this->actingAs($admin)
            ->postJson('/super-admin/signature', ['signature_data' => $fakeSig])
            ->assertOk();

        $this->assertSame($fakeSig, $admin->fresh()->signature_data);

        // Simulate stale intended URL to /super-admin/trials, then logout & login as trial principal
        $this->actingAs($admin)
            ->postJson('/super-admin/trials', [
                'school_name' => 'مدرسة اختبار بدون 403',
                'education_type' => EducationType::GOVERNMENT->value,
                'principal_name' => 'مدير تجريبي',
                'principal_email' => 'no403@example.test',
                'principal_password' => 'secret123',
                'duration_value' => 3,
                'duration_unit' => TrialDurationUnit::DAY->value,
            ])
            ->assertCreated();

        $this->post('/logout');

        $this->withSession(['url.intended' => url('/super-admin/trials')])
            ->post('/login', [
                'email' => 'no403@example.test',
                'password' => 'secret123',
            ])
            ->assertRedirect(route('principal.dashboard'));

        $this->get('/principal/dashboard')->assertOk();
    }
}
