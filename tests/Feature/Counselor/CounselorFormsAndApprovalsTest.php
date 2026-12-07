<?php

namespace Tests\Feature\Counselor;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Models\Counselor;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CounselorFormsAndApprovalsTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolWithPrincipalAndCounselor(string $name = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $name,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,PRINCIPAL_SIG',
        ]);

        $counselor = User::factory()->create([
            'role' => UserRole::COUNSELOR,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,COUNSELOR_SIG',
        ]);

        Counselor::create([
            'school_id' => $school->id,
            'user_id' => $counselor->id,
            'specialty' => 'التوجيه الطلابي',
        ]);

        return [$school, $principal, $counselor];
    }

    public function test_counselor_can_visit_all_four_form_pages_and_approvals_page(): void
    {
        [, , $counselor] = $this->createSchoolWithPrincipalAndCounselor();

        $pages = [
            '/counselor/care/cases-protection' => 'Counselor/CareCasesProtection',
            '/counselor/guidance/behavior-sessions' => 'Counselor/GuidanceBehaviorSessions',
            '/counselor/support/academic-gifted' => 'Counselor/SupportAcademicGifted',
            '/counselor/support/programs-reports' => 'Counselor/SupportProgramsReports',
            '/counselor/approvals' => 'Counselor/Approvals',
        ];

        foreach ($pages as $url => $component) {
            $this->actingAs($counselor)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_counselor_form_approval_lifecycle_with_principal(): void
    {
        [, $principal, $counselor] = $this->createSchoolWithPrincipalAndCounselor();

        // 1. Counselor creates & submits new CN-01 form for approval
        $res = $this->actingAs($counselor)->postJson('/counselor/forms/records', [
            'form_key' => SchoolFormKey::CN_01_COUNSELING_SESSIONS_LOG->value,
            'status' => SchoolFormStatus::ISSUED->value, // Normalized to pending_approval
            'subject_name' => 'شهر جمادى الأولى',
            'payload' => ['fields' => ['period_label' => 'شهر جمادى الأولى']],
        ]);

        $res->assertCreated()
            ->assertJsonPath('record.form_code', 'CN-01')
            ->assertJsonPath('record.status', SchoolFormStatus::PENDING_APPROVAL->value);

        $recordId = $res->json('record.id');

        // 2. Principal sees it in /principal/approvals/records and approves it
        $this->actingAs($principal)
            ->getJson('/principal/approvals/records?status=pending_approval')
            ->assertOk()
            ->assertJsonPath('records.0.id', $recordId);

        $this->actingAs($principal)
            ->postJson("/principal/approvals/records/{$recordId}/approve")
            ->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::ISSUED->value);

        // 3. Counselor sees both signatures on approved record and cannot edit/delete it
        $this->actingAs($counselor)
            ->getJson("/counselor/approvals/records/{$recordId}")
            ->assertOk()
            ->assertJsonPath('record.submitter_signature', 'data:image/png;base64,COUNSELOR_SIG')
            ->assertJsonPath('record.approver_signature', 'data:image/png;base64,PRINCIPAL_SIG');

        $this->actingAs($counselor)
            ->putJson("/counselor/forms/records/{$recordId}", [
                'form_key' => SchoolFormKey::CN_01_COUNSELING_SESSIONS_LOG->value,
                'status' => SchoolFormStatus::DRAFT->value,
            ])
            ->assertStatus(422);

        $this->actingAs($counselor)
            ->deleteJson("/counselor/forms/records/{$recordId}")
            ->assertStatus(422);
    }

    public function test_counselor_cannot_access_other_school_form_records(): void
    {
        [, , $counselorA] = $this->createSchoolWithPrincipalAndCounselor('مدرسة أ');
        [, , $counselorB] = $this->createSchoolWithPrincipalAndCounselor('مدرسة ب');

        $recordB = $this->actingAs($counselorB)->postJson('/counselor/forms/records', [
            'form_key' => SchoolFormKey::CN_04_GUIDANCE_PROGRAMS_PLAN->value,
            'status' => SchoolFormStatus::DRAFT->value,
        ])->assertCreated()->json('record.id');

        $this->actingAs($counselorA)
            ->getJson("/counselor/forms/records/{$recordB}")
            ->assertForbidden();

        $this->actingAs($counselorA)
            ->getJson("/counselor/approvals/records/{$recordB}")
            ->assertForbidden();
    }
}
