<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\UserRole;
use App\Models\PlatformAffiliate;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase15MarketersAndOwnerTest extends TestCase
{
    use RefreshDatabase;

    private function makeUsers(): array
    {
        $superAdmin = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::SUPER_ADMIN,
        ]);

        $school = School::create([
            'name' => 'ثانوية المستقبل',
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$superAdmin, $principal, $school];
    }

    public function test_marketers_hub_24h_code_correspondence_and_public_portal(): void
    {
        [$superAdmin, $principal] = $this->makeUsers();

        $this->actingAs($principal)->get('/super-admin/marketers')->assertForbidden();
        $this->actingAs($superAdmin)->get('/super-admin/marketers')->assertOk();

        $affiliate = PlatformAffiliate::create([
            'name' => 'مسوق الرياض المعتمد',
            'phone' => '0550001122',
            'referral_code' => 'RIYADH10',
            'commission_pct' => 15,
            'is_active' => true,
        ]);

        $dataRes = $this->actingAs($superAdmin)
            ->getJson('/super-admin/marketers/data')
            ->assertOk()
            ->assertJsonPath('stats.directorates_count', 16);

        $portalToken = $dataRes->json('affiliates.0.portal_token');
        $this->assertNotEmpty($portalToken);

        // Rotate 24h code
        $rotRes = $this->actingAs($superAdmin)
            ->postJson("/super-admin/marketers/{$affiliate->id}/rotate-code")
            ->assertOk();
        $this->assertStringStartsWith('MDR-', $rotRes->json('temp_code'));

        // Send correspondence to Education Directorate
        $this->actingAs($superAdmin)
            ->postJson('/super-admin/marketers/correspondence', [
                'directorate_name' => 'إدارة تعليم الرياض',
                'subject' => 'مبادرة التحول الرقمي للمدارس الحكومية',
                'message_body' => 'نتشرف بتقديم عرض منصة مِدراك المجاني لـ 60 مدرسة.',
            ])
            ->assertCreated();

        // Public Marketer Portal & lead submission
        $this->get("/marketer/portal/{$portalToken}")->assertOk();
        $this->postJson("/marketer/portal/{$portalToken}/leads", [
            'school_name' => 'متوسطة ابن خلدون',
            'directorate' => 'إدارة تعليم الرياض',
            'contact_name' => 'أ. فهد الحربي',
            'contact_phone' => '0553334455',
        ])->assertCreated();

        $this->actingAs($superAdmin)
            ->getJson('/super-admin/marketers/data')
            ->assertOk()
            ->assertJsonPath('stats.leads_count', 1)
            ->assertJsonPath('stats.messages_count', 1);
    }

    public function test_owner_finance_expenses_and_electronic_contract_signing(): void
    {
        [$superAdmin, $principal, $school] = $this->makeUsers();

        $this->actingAs($principal)->get('/super-admin/owner-finance')->assertForbidden();
        $this->actingAs($superAdmin)->get('/super-admin/owner-finance')->assertOk();

        $expRes = $this->actingAs($superAdmin)
            ->postJson('/super-admin/owner-finance/expenses', [
                'title' => 'خادم السحابة الرئيسي',
                'category' => 'opex_monthly',
                'amount' => 450,
                'billing_cycle' => 'monthly',
                'expense_date' => '2026-12-18',
            ])
            ->assertCreated();

        $expId = $expRes->json('expense.id');

        $cntRes = $this->actingAs($superAdmin)
            ->postJson('/super-admin/owner-finance/contracts', [
                'school_id' => $school->id,
                'school_name' => $school->name,
                'principal_name' => $principal->name,
                'total_value' => 2400,
                'contract_terms' => 'بنود العقد الإلكتروني الملزم للمنصة.',
            ])
            ->assertCreated();

        $token = $cntRes->json('contract.signed_token');
        $this->assertNotEmpty($token);

        // Public contract view & sign
        $this->get("/contracts/sign/{$token}")->assertOk();
        $this->postJson("/contracts/sign/{$token}")->assertOk();

        $this->actingAs($superAdmin)
            ->getJson('/super-admin/owner-finance/data')
            ->assertOk()
            ->assertJsonPath('summary.total_expenses', 450)
            ->assertJsonPath('summary.signed_contracts', 1);

        $this->actingAs($superAdmin)
            ->deleteJson("/super-admin/owner-finance/expenses/{$expId}")
            ->assertOk();
    }
}
