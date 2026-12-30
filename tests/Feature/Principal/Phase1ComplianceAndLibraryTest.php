<?php

namespace Tests\Feature\Principal;

use App\Enums\ComplianceAgreementType;
use App\Enums\UserRole;
use App\Models\ComplianceAcknowledgment;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase1ComplianceAndLibraryTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(): User
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك النموذجية',
            'ministry_code' => '441205',
            'is_active' => true,
            'brand_color' => '#1B5E4B',
        ]);

        return User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'أ. مدير المدرسة',
        ]);
    }

    public function test_official_brand_logos_exist_in_public_directory(): void
    {
        $this->assertFileExists(public_path('images/brand/midrak-logo.jpg'));
        $this->assertFileExists(public_path('images/brand/moe-logo.jpeg'));
        $this->assertFileExists(public_path('images/brand/midrak-bg-4k.svg'));
    }

    public function test_principal_can_view_compliance_center_and_accept_disclaimer(): void
    {
        $principal = $this->createPrincipal();

        $this->actingAs($principal)
            ->get('/principal/compliance-center')
            ->assertOk();

        $this->actingAs($principal)
            ->postJson('/compliance/accept', [
                'agreement_type' => ComplianceAgreementType::FIRST_LOGIN_DISCLAIMER->value,
                'acknowledged_noor_reference' => true,
                'acknowledged_pdpl' => true,
                'acknowledged_no_duplication' => true,
            ])
            ->assertOk()
            ->assertJsonPath('acknowledgment.version', ComplianceAcknowledgment::CURRENT_VERSION);

        $this->assertDatabaseHas('compliance_acknowledgments', [
            'user_id' => $principal->id,
            'school_id' => $principal->school_id,
            'agreement_type' => ComplianceAgreementType::FIRST_LOGIN_DISCLAIMER->value,
            'version' => ComplianceAcknowledgment::CURRENT_VERSION,
        ]);
    }

    public function test_digital_library_exposes_indexed_1448_bags_and_63_exam_templates(): void
    {
        $principal = $this->createPrincipal();

        $res = $this->actingAs($principal)
            ->getJson('/principal/digital-library/reference')
            ->assertOk();

        $this->assertGreaterThanOrEqual(480, $res->json('total'));
        $this->assertEquals(63, $res->json('counts.exam_templates_63'));

        $examRes = $this->actingAs($principal)
            ->getJson('/principal/digital-library/reference?collection=exam_templates_63')
            ->assertOk();

        $this->assertEquals(63, $examRes->json('total'));
        $firstId = $examRes->json('items.0.id');
        $this->assertNotEmpty($firstId);

        $this->actingAs($principal)
            ->get("/principal/digital-library/reference/{$firstId}/download")
            ->assertOk();
    }
}
