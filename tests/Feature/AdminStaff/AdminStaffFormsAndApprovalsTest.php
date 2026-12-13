<?php

namespace Tests\Feature\AdminStaff;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Models\AdministrativeStaff;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminStaffFormsAndApprovalsTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolWithPrincipalAndAdminStaff(string $name = 'مدرسة التميز'): array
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

        $adminStaff = User::factory()->create([
            'role' => UserRole::ADMIN_STAFF,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,ADMIN_SIG',
        ]);

        AdministrativeStaff::create([
            'school_id' => $school->id,
            'user_id' => $adminStaff->id,
            'job_title' => 'مساعد إداري',
        ]);

        return [$school, $principal, $adminStaff];
    }

    public function test_admin_staff_can_visit_all_four_form_pages_and_approvals_page(): void
    {
        [, , $adminStaff] = $this->createSchoolWithPrincipalAndAdminStaff();

        $pages = [
            '/admin-staff/forms/staff-attendance' => 'AdminStaff/FormsStaffAttendance',
            '/admin-staff/forms/student-admission' => 'AdminStaff/FormsStudentAdmission',
            '/admin-staff/forms/daily-registers' => 'AdminStaff/FormsDailyRegisters',
            '/admin-staff/forms/circulars-decisions' => 'AdminStaff/FormsCircularsDecisions',
            '/admin-staff/approvals' => 'AdminStaff/Approvals',
        ];

        foreach ($pages as $url => $component) {
            $this->actingAs($adminStaff)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_admin_staff_form_approval_lifecycle_with_principal(): void
    {
        [, $principal, $adminStaff] = $this->createSchoolWithPrincipalAndAdminStaff();

        $res = $this->actingAs($adminStaff)->postJson('/admin-staff/forms/records', [
            'form_key' => SchoolFormKey::AS_01_STAFF_PERMISSION->value,
            'status' => SchoolFormStatus::ISSUED->value,
            'subject_name' => 'أ. خالد الحربي',
            'payload' => ['fields' => ['employee_name' => 'أ. خالد الحربي']],
        ]);

        $res->assertCreated()
            ->assertJsonPath('record.form_code', 'AS-01')
            ->assertJsonPath('record.status', SchoolFormStatus::PENDING_APPROVAL->value);

        $recordId = $res->json('record.id');

        $this->actingAs($principal)
            ->getJson('/principal/approvals/records?status=pending_approval')
            ->assertOk()
            ->assertJsonPath('records.0.id', $recordId);

        $this->actingAs($principal)
            ->postJson("/principal/approvals/records/{$recordId}/approve")
            ->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::ISSUED->value);

        $this->actingAs($adminStaff)
            ->getJson("/admin-staff/approvals/records/{$recordId}")
            ->assertOk()
            ->assertJsonPath('record.submitter_signature', 'data:image/png;base64,ADMIN_SIG')
            ->assertJsonPath('record.approver_signature', 'data:image/png;base64,PRINCIPAL_SIG');

        $this->actingAs($adminStaff)
            ->putJson("/admin-staff/forms/records/{$recordId}", [
                'form_key' => SchoolFormKey::AS_01_STAFF_PERMISSION->value,
                'status' => SchoolFormStatus::DRAFT->value,
            ])
            ->assertStatus(422);

        $this->actingAs($adminStaff)
            ->deleteJson("/admin-staff/forms/records/{$recordId}")
            ->assertStatus(422);
    }

    public function test_admin_staff_cannot_access_other_school_form_records(): void
    {
        [, , $adminA] = $this->createSchoolWithPrincipalAndAdminStaff('مدرسة أ');
        [, , $adminB] = $this->createSchoolWithPrincipalAndAdminStaff('مدرسة ب');

        $recordB = $this->actingAs($adminB)->postJson('/admin-staff/forms/records', [
            'form_key' => SchoolFormKey::AS_09_CIRCULARS_DISTRIBUTION_LOG->value,
            'status' => SchoolFormStatus::DRAFT->value,
        ])->assertCreated()->json('record.id');

        $this->actingAs($adminA)
            ->getJson("/admin-staff/forms/records/{$recordB}")
            ->assertForbidden();

        $this->actingAs($adminA)
            ->getJson("/admin-staff/approvals/records/{$recordB}")
            ->assertForbidden();
    }
}
