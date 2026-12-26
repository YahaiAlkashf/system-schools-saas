<?php

namespace Tests\Feature\Public;

use App\Enums\BillingCycle;
use App\Enums\CouponDiscountType;
use App\Enums\EducationType;
use App\Enums\InvoiceStatus;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\DiscountCoupon;
use App\Models\PlatformInvoice;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SelfSubscriptionStripeTest extends TestCase
{
    use RefreshDatabase;

    private function createActivePlan(): SubscriptionPlan
    {
        return SubscriptionPlan::create([
            'name' => 'باقة التميز السنوية',
            'billing_cycle' => BillingCycle::ANNUAL,
            'price' => 2000,
            'price_before_discount' => 2000,
            'discount_percent' => 10,
            'price_after_discount' => 1800,
            'vat_enabled' => true,
            'vat_rate' => 15,
            'vat_amount' => 270,
            'gross_amount' => 2070,
            'allowed_toolkit_keys' => array_map(fn (SchoolToolkitKey $k) => $k->value, SchoolToolkitKey::cases()),
            'is_active' => true,
            'is_public' => true,
        ]);
    }

    public function test_guest_must_be_authenticated_to_access_subscription_wizard(): void
    {
        $this->get('/subscribe')->assertRedirect('/login');
    }

    public function test_manual_owner_activation_flow_when_stripe_is_disabled_and_sandbox_bypass_is_blocked(): void
    {
        config(['services.stripe.secret' => '']);

        $plan = $this->createActivePlan();
        $user = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::TEACHER,
        ]);

        // 1. Landing page & wizard load
        $this->get('/')->assertOk();
        $this->actingAs($user)->get("/subscribe?plan={$plan->id}")->assertOk();

        // 2. Preview frozen contract
        $this->actingAs($user)
            ->postJson('/subscribe/preview-contract', [
                'school_name' => 'أكاديمية النخبة العالمية',
                'education_type' => EducationType::INTERNATIONAL->value,
                'stage' => 'ثانوي',
                'city' => 'الرياض',
                'subscription_plan_id' => $plan->id,
            ])
            ->assertOk()
            ->assertJsonPath('plan_snapshot.gross_amount', 2070);

        // 3. Submit contract when Stripe is disabled -> manual owner activation only
        $checkoutRes = $this->actingAs($user)
            ->postJson('/subscribe/checkout', [
                'school_name' => 'أكاديمية النخبة العالمية',
                'education_type' => EducationType::INTERNATIONAL->value,
                'stage' => 'ثانوي',
                'city' => 'الرياض',
                'phone' => '0551112233',
                'subscription_plan_id' => $plan->id,
                'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
            ])
            ->assertOk()
            ->assertJsonPath('mode', 'manual')
            ->assertJsonPath('pending_owner_activation', true)
            ->assertJsonPath('checkout_url', null);

        $school = School::where('name', 'أكاديمية النخبة العالمية')->firstOrFail();
        $contract = SchoolContract::where('school_id', $school->id)->firstOrFail();

        $this->assertFalse((bool) $school->is_active);
        $this->assertTrue((bool) $school->pending_payment_activation);
        $this->assertDatabaseCount('platform_invoices', 0);

        // 4. Attempting to bypass payment using a fake cs_sandbox_ session_id MUST fail
        $this->actingAs($user)
            ->get(route('subscribe.stripe.success', [
                'contract' => $contract->token,
                'session_id' => 'cs_sandbox_forged_1234567890',
            ]))
            ->assertRedirect(route('subscribe.show'));

        $school->refresh();
        $user->refresh();
        $this->assertFalse((bool) $school->is_active);
        $this->assertNull($user->school_id);
        $this->assertDatabaseCount('platform_invoices', 0);
    }

    public function test_live_stripe_checkout_rejects_sandbox_bypass_and_verifies_real_session(): void
    {
        config(['services.stripe.secret' => 'sk_test_fake_secret_key']);

        $plan = $this->createActivePlan();
        $user = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::TEACHER,
        ]);

        Http::fake([
            'https://api.stripe.com/v1/checkout/sessions' => Http::response([
                'id' => 'cs_test_real_session_001',
                'url' => 'https://checkout.stripe.com/pay/cs_test_real_session_001',
            ], 200),
        ]);

        $checkoutRes = $this->actingAs($user)
            ->postJson('/subscribe/checkout', [
                'school_name' => 'مدرسة المستقبل الذكية',
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'متوسط',
                'city' => 'جدة',
                'phone' => '0552223344',
                'subscription_plan_id' => $plan->id,
                'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
            ])
            ->assertOk()
            ->assertJsonPath('mode', 'live')
            ->assertJsonPath('checkout_url', 'https://checkout.stripe.com/pay/cs_test_real_session_001');

        $school = School::where('name', 'مدرسة المستقبل الذكية')->firstOrFail();
        $contract = SchoolContract::where('school_id', $school->id)->firstOrFail();

        // Attempting cs_sandbox_ bypass even when Stripe IS configured MUST fail
        $this->actingAs($user)
            ->get(route('subscribe.stripe.success', [
                'contract' => $contract->token,
                'session_id' => 'cs_sandbox_bypass_attempt',
            ]))
            ->assertRedirect(route('subscribe.show'));

        $this->assertFalse((bool) $school->fresh()->is_active);

        // Valid verified Stripe session with matching metadata & amount activates the school
        Http::fake([
            'https://api.stripe.com/v1/checkout/sessions/cs_test_real_session_001' => Http::response([
                'id' => 'cs_test_real_session_001',
                'payment_status' => 'paid',
                'amount_total' => 207000,
                'metadata' => [
                    'contract_id' => (string) $contract->id,
                    'school_id' => (string) $school->id,
                    'user_id' => (string) $user->id,
                ],
            ], 200),
        ]);

        $this->actingAs($user)
            ->get(route('subscribe.stripe.success', [
                'contract' => $contract->token,
                'session_id' => 'cs_test_real_session_001',
            ]))
            ->assertRedirect(route('principal.dashboard'));

        $school->refresh();
        $user->refresh();

        $this->assertTrue((bool) $school->is_active);
        $this->assertFalse((bool) $school->pending_payment_activation);
        $this->assertSame($school->id, $user->school_id);
        $this->assertEquals(UserRole::PRINCIPAL, $user->role);

        $invoice = PlatformInvoice::where('school_id', $school->id)->first();
        $this->assertNotNull($invoice);
        $this->assertEquals(InvoiceStatus::PAID, $invoice->status);
        $this->assertSame(2070.0, (float) $invoice->total_amount);
    }

    public function test_non_principal_school_members_cannot_manage_or_downgrade_subscription(): void
    {
        $plan = $this->createActivePlan();
        $lowerPlan = SubscriptionPlan::create([
            'name' => 'باقة أساسية',
            'billing_cycle' => BillingCycle::MONTHLY,
            'price' => 300,
            'gross_amount' => 300,
            'is_active' => true,
            'is_public' => true,
        ]);

        $school = School::create([
            'name' => 'مدرسة الاختبار',
            'is_active' => true,
            'subscription_plan_id' => $plan->id,
            'subscription_ends_at' => now()->addMonths(6)->toDateString(),
        ]);

        foreach ([UserRole::STUDENT, UserRole::VICE_PRINCIPAL, UserRole::COUNSELOR, UserRole::ADMIN_STAFF] as $role) {
            $member = User::factory()->create([
                'school_id' => $school->id,
                'role' => $role,
            ]);

            $this->actingAs($member)->get('/subscribe')->assertForbidden();
            $this->actingAs($member)->postJson('/subscribe/schedule-downgrade', [
                'subscription_plan_id' => $lowerPlan->id,
            ])->assertForbidden();
            $this->actingAs($member)->deleteJson('/subscribe/schedule-downgrade')->assertForbidden();
            $this->actingAs($member)->postJson('/subscribe/checkout', [
                'school_name' => $school->name,
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'ابتدائي',
                'city' => 'الرياض',
                'subscription_plan_id' => $lowerPlan->id,
                'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
            ])->assertForbidden();
        }
    }

    public function test_fixed_coupon_applies_fixed_discount_and_increments_used_count(): void
    {
        config(['services.stripe.secret' => '']);

        $plan = $this->createActivePlan();
        $coupon = DiscountCoupon::create([
            'code' => 'SAVE300',
            'discount_type' => CouponDiscountType::FIXED,
            'discount_value' => 300,
            'max_uses' => 1,
            'used_count' => 0,
            'is_active' => true,
        ]);

        $user = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::TEACHER,
        ]);

        // Net was 1800 -> fixed discount 300 -> new net 1500 + 15% VAT (225) = 1725
        $this->actingAs($user)
            ->postJson('/subscribe/preview-contract', [
                'school_name' => 'مدرسة الكوبون',
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'ابتدائي',
                'city' => 'الرياض',
                'subscription_plan_id' => $plan->id,
                'coupon_code' => 'SAVE300',
            ])
            ->assertOk()
            ->assertJsonPath('plan_snapshot.net_amount', 1500)
            ->assertJsonPath('plan_snapshot.gross_amount', 1725);

        $this->actingAs($user)
            ->postJson('/subscribe/checkout', [
                'school_name' => 'مدرسة الكوبون',
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'ابتدائي',
                'city' => 'الرياض',
                'subscription_plan_id' => $plan->id,
                'coupon_code' => 'SAVE300',
                'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
            ])
            ->assertOk();

        // Coupon is now exhausted (used_count = 1 of 1)
        $this->assertSame(1, $coupon->fresh()->used_count);

        // Second preview with the same single-use coupon gets NO extra discount (still 2070)
        $this->actingAs($user)
            ->postJson('/subscribe/preview-contract', [
                'school_name' => 'مدرسة أخرى',
                'education_type' => EducationType::GOVERNMENT->value,
                'stage' => 'ابتدائي',
                'city' => 'الرياض',
                'subscription_plan_id' => $plan->id,
                'coupon_code' => 'SAVE300',
            ])
            ->assertOk()
            ->assertJsonPath('plan_snapshot.gross_amount', 2070);
    }
}
