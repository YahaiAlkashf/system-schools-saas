<?php

namespace Tests\Feature\Public;

use App\Enums\BillingCycle;
use App\Enums\EducationType;
use App\Enums\InvoiceStatus;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\PlatformInvoice;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SelfSubscriptionStripeTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_must_be_authenticated_to_access_subscription_wizard(): void
    {
        $this->get('/subscribe')->assertRedirect('/login');
    }

    public function test_authenticated_user_completes_school_subscription_contract_and_stripe_checkout(): void
    {
        $plan = SubscriptionPlan::create([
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

        $user = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::TEACHER,
        ]);

        // 1. Landing page shows active public plans
        $this->get('/')->assertOk();

        // 2. Logged-in user opens /subscribe?plan=...
        $this->actingAs($user)
            ->get("/subscribe?plan={$plan->id}")
            ->assertOk();

        // 3. Preview frozen contract with international education type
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

        // 4. Sign contract & start Stripe Checkout (sandbox when STRIPE_SECRET is empty)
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
            ->assertOk();

        $checkoutUrl = $checkoutRes->json('checkout_url');
        $this->assertNotEmpty($checkoutUrl);

        // School is pending until Stripe success callback
        $school = School::where('name', 'أكاديمية النخبة العالمية')->firstOrFail();
        $this->assertFalse((bool) $school->is_active);
        $this->assertTrue((bool) $school->pending_payment_activation);

        // 5. Follow Stripe success callback -> activates school, assigns principal role & creates paid invoice
        $this->actingAs($user)
            ->get($checkoutUrl)
            ->assertRedirect(route('principal.dashboard'));

        $school->refresh();
        $user->refresh();

        $this->assertTrue((bool) $school->is_active);
        $this->assertFalse((bool) $school->pending_payment_activation);
        $this->assertEquals(EducationType::INTERNATIONAL, $school->education_type);
        $this->assertSame($school->id, $user->school_id);
        $this->assertEquals(UserRole::PRINCIPAL, $user->role);

        $this->assertDatabaseHas('school_contracts', [
            'school_id' => $school->id,
            'status' => 'signed',
        ]);

        $invoice = PlatformInvoice::where('school_id', $school->id)->first();
        $this->assertNotNull($invoice);
        $this->assertEquals(InvoiceStatus::PAID, $invoice->status);
        $this->assertSame(2070.0, (float) $invoice->total_amount);
    }
}
