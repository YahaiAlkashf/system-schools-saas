<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\CouponDiscountType;
use App\Enums\InvoiceStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommerceTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_manage_plans_coupons_affiliates_and_zatca_invoices(): void
    {
        $superAdmin = User::factory()->create(['role' => UserRole::SUPER_ADMIN]);
        $school = School::create(['name' => 'مدرسة الريادة', 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);

        $this->actingAs($superAdmin)->get('/super-admin/commerce')->assertOk();

        // 1. Seed 3 plans
        $this->actingAs($superAdmin)
            ->postJson('/super-admin/commerce/seed-plans')
            ->assertOk()
            ->assertJsonPath('created', 3);

        // 2. Public Welcome page renders 200 with active plans
        $this->get('/')->assertOk();

        // 3. Create 10% coupon
        $this->actingAs($superAdmin)
            ->postJson('/super-admin/commerce/coupons', [
                'code' => 'SAAD10',
                'discount_type' => CouponDiscountType::PERCENTAGE->value,
                'discount_value' => 10,
                'max_uses' => 50,
            ])
            ->assertCreated();

        // 4. Create 10% commission affiliate
        $this->actingAs($superAdmin)
            ->postJson('/super-admin/commerce/affiliates', [
                'name' => 'شريك التسويق',
                'referral_code' => 'PARTNER1',
                'commission_pct' => 10,
            ])
            ->assertCreated();

        // 5. Issue ZATCA Invoice: 1000 subtotal - 10% (100) = 900 taxable + 15% VAT (135) = 1035 total
        $invRes = $this->actingAs($superAdmin)
            ->postJson('/super-admin/commerce/invoices', [
                'school_id' => $school->id,
                'subtotal' => 1000,
                'coupon_code' => 'SAAD10',
                'affiliate_code' => 'PARTNER1',
                'vat_rate' => 15,
                'status' => InvoiceStatus::PAID->value,
            ])
            ->assertCreated();

        $this->assertEquals(100.0, (float) $invRes->json('invoice.discount_amount'));
        $this->assertEquals(135.0, (float) $invRes->json('invoice.vat_amount'));
        $this->assertEquals(1035.0, (float) $invRes->json('invoice.total_amount'));
        $this->assertNotEmpty($invRes->json('invoice.zatca_qr_base64'));

        // Verify affiliate earned 10% of 900 = 90 SAR
        $this->assertDatabaseHas('platform_affiliates', [
            'referral_code' => 'PARTNER1',
            'referrals_count' => 1,
            'total_earned' => 90.00,
        ]);

        // 6. Export CSV
        $this->actingAs($superAdmin)->get('/super-admin/commerce/invoices/export')->assertOk();
    }

    public function test_non_super_admin_cannot_access_commerce_hub(): void
    {
        $school = School::create(['name' => 'مدرسة', 'stage' => 'الثانوية', 'city' => 'جدة', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        $this->actingAs($principal)->get('/super-admin/commerce')->assertForbidden();
    }
}
