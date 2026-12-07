<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VicePrincipalFormsTest extends TestCase
{
    use RefreshDatabase;

    private function createVicePrincipal(array $schoolOverrides = []): array
    {
        $school = School::create(array_merge([
            'name' => 'مدرسة التميز النموذجية',
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ], $schoolOverrides));

        $vpUser = User::factory()->create([
            'role' => UserRole::VICE_PRINCIPAL,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ]);

        VicePrincipal::create([
            'school_id' => $school->id,
            'user_id' => $vpUser->id,
            'vp_track' => 'educational',
            'is_active' => true,
        ]);

        return [$school, $vpUser];
    }

    public function test_vice_principal_can_visit_all_eight_form_section_pages(): void
    {
        [, $vpUser] = $this->createVicePrincipal();

        $pages = [
            '/vice-principal/academic/supervision' => 'VicePrincipal/AcademicSupervision',
            '/vice-principal/academic/exams' => 'VicePrincipal/AcademicExams',
            '/vice-principal/school-affairs/attendance-inquiries' => 'VicePrincipal/SchoolAttendanceInquiries',
            '/vice-principal/school-affairs/custody-facilities' => 'VicePrincipal/SchoolCustodyFacilities',
            '/vice-principal/student-affairs/behavior-permissions' => 'VicePrincipal/StudentBehaviorPermissions',
            '/vice-principal/student-affairs/activities-guidance' => 'VicePrincipal/StudentActivitiesGuidance',
            '/vice-principal/plans-programs/plans' => 'VicePrincipal/PlansOperational',
            '/vice-principal/plans-programs/circulars-programs' => 'VicePrincipal/CircularsPrograms',
        ];

        foreach ($pages as $url => $component) {
            $this->actingAs($vpUser)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_vice_principal_can_create_draft_and_submit_new_vp_form_for_approval(): void
    {
        [$school, $vpUser] = $this->createVicePrincipal();

        $createResponse = $this->actingAs($vpUser)->postJson('/vice-principal/forms/records', [
            'form_key' => SchoolFormKey::VP_08_OPEN_EXAM_ENVELOPES->value,
            'status' => SchoolFormStatus::DRAFT->value,
            'subject_name' => 'الرياضيات',
            'record_date' => '2026-12-07',
            'payload' => ['fields' => ['subject_name' => 'الرياضيات']],
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('record.status', SchoolFormStatus::DRAFT->value)
            ->assertJsonPath('record.form_code', 'VP-08');

        $recordId = $createResponse->json('record.id');

        // Submit for approval (even if client sends 'issued', controller normalizes to 'pending_approval')
        $submitResponse = $this->actingAs($vpUser)->putJson("/vice-principal/forms/records/{$recordId}", [
            'form_key' => SchoolFormKey::VP_08_OPEN_EXAM_ENVELOPES->value,
            'status' => SchoolFormStatus::ISSUED->value,
            'subject_name' => 'الرياضيات',
            'payload' => ['fields' => ['subject_name' => 'الرياضيات']],
        ]);

        $submitResponse->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::PENDING_APPROVAL->value);

        $record = SchoolFormRecord::findOrFail($recordId);
        $this->assertSame($school->id, $record->school_id);
        $this->assertSame($vpUser->id, $record->submitted_by);
        $this->assertNotNull($record->submitted_at);
        $this->assertSame($vpUser->signature_data, $record->submitter_signature);

        // Filtering by form_keys CSV returns only matching records
        $listResponse = $this->actingAs($vpUser)->getJson(
            '/vice-principal/forms/records?form_keys=vp_08_open_exam_envelopes,vp_09_exam_daily_absence'
        );

        $listResponse->assertOk()
            ->assertJsonPath('counts.all', 1)
            ->assertJsonPath('counts.pending_approval', 1);
    }

    public function test_vice_principal_cannot_edit_or_delete_already_issued_record(): void
    {
        [$school, $vpUser] = $this->createVicePrincipal();

        $record = SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vpUser->id,
            'department' => SchoolFormDepartment::TEACHING_LEARNING,
            'section' => 'achievement_exams',
            'form_key' => SchoolFormKey::VP_12_GRADE_MODIFICATION,
            'form_code' => 'VP-12',
            'title' => 'استمارة تعديل درجة طالب',
            'status' => SchoolFormStatus::ISSUED,
            'issued_at' => now(),
        ]);

        $this->actingAs($vpUser)
            ->putJson("/vice-principal/forms/records/{$record->id}", [
                'form_key' => SchoolFormKey::VP_12_GRADE_MODIFICATION->value,
                'status' => SchoolFormStatus::DRAFT->value,
            ])
            ->assertStatus(422);

        $this->actingAs($vpUser)
            ->deleteJson("/vice-principal/forms/records/{$record->id}")
            ->assertStatus(422);
    }

    public function test_vice_principal_cannot_access_other_school_form_records(): void
    {
        [, $vpUser] = $this->createVicePrincipal();
        [$otherSchool, $otherVp] = $this->createVicePrincipal(['name' => 'مدرسة أخرى']);

        $otherRecord = SchoolFormRecord::create([
            'school_id' => $otherSchool->id,
            'created_by' => $otherVp->id,
            'department' => SchoolFormDepartment::STUDENT_AFFAIRS,
            'section' => 'activities_partnership',
            'form_key' => SchoolFormKey::VP_27_POSITIVE_BEHAVIOR,
            'form_code' => 'VP-27',
            'title' => 'رصد الحالات الإيجابية',
            'status' => SchoolFormStatus::DRAFT,
        ]);

        $this->actingAs($vpUser)
            ->getJson("/vice-principal/forms/records/{$otherRecord->id}")
            ->assertForbidden();

        $this->actingAs($vpUser)
            ->deleteJson("/vice-principal/forms/records/{$otherRecord->id}")
            ->assertForbidden();
    }
}
