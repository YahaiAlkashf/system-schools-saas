<?php

namespace Tests\Feature\Principal;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolFormRecordTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_principal_can_crud_school_form_records_and_fetch_people_options(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        User::factory()->create([
            'school_id' => $school->id,
            'name' => 'خالد المعلم',
            'role' => UserRole::TEACHER,
        ]);

        Student::create([
            'school_id' => $school->id,
            'name' => 'سعد الطالب',
            'academic_year' => '1448هـ',
            'classroom' => 'أول ثانوي أ',
            'parent_phone' => '0500000000',
        ]);

        // 1. People autocomplete endpoint (staff + students)
        $this->actingAs($principal)
            ->getJson('/principal/forms/people')
            ->assertOk()
            ->assertJsonCount(2, 'staff')
            ->assertJsonCount(1, 'students');

        // 2. Store draft (auto-derives department, section, form_code, is_confidential)
        $storeRes = $this->actingAs($principal)->postJson('/principal/forms/records', [
            'form_key' => SchoolFormKey::FORM_05_CASE_STUDY_INTERVENTION->value,
            'status' => 'draft',
            'academic_year' => '1448هـ',
            'semester' => 'الفصل الدراسي الأول',
            'record_date' => '1448/02/15هـ',
            'subject_name' => 'سعد الطالب',
            'header_meta' => ['schoolName' => $school->name],
            'payload' => [
                'fields' => ['student_name' => 'سعد الطالب'],
                'textareas' => ['notes' => 'متابعة إرشادية أولية'],
            ],
        ]);

        $storeRes->assertCreated()
            ->assertJsonPath('record.department', SchoolFormDepartment::STUDENT_AFFAIRS->value)
            ->assertJsonPath('record.section', 'guidance-care')
            ->assertJsonPath('record.form_code', '05')
            ->assertJsonPath('record.is_confidential', true)
            ->assertJsonPath('record.status', 'draft');

        $recordId = $storeRes->json('record.id');

        // 3. Index filtering by department & section
        $this->actingAs($principal)
            ->getJson('/principal/forms/records?department=student_affairs&section=guidance-care')
            ->assertOk()
            ->assertJsonCount(1, 'records')
            ->assertJsonPath('counts.all', 1)
            ->assertJsonPath('counts.draft', 1)
            ->assertJsonPath('counts.issued', 0);

        // 4. Show record
        $this->actingAs($principal)
            ->getJson("/principal/forms/records/{$recordId}")
            ->assertOk()
            ->assertJsonPath('record.payload.fields.student_name', 'سعد الطالب');

        // 5. Update to issued
        $this->actingAs($principal)
            ->putJson("/principal/forms/records/{$recordId}", [
                'form_key' => SchoolFormKey::FORM_05_CASE_STUDY_INTERVENTION->value,
                'status' => 'issued',
                'academic_year' => '1448هـ',
                'subject_name' => 'سعد الطالب',
                'payload' => [
                    'fields' => ['student_name' => 'سعد الطالب'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('record.status', 'issued');

        $this->assertNotNull(SchoolFormRecord::find($recordId)->issued_at);

        // 6. Delete record (soft delete)
        $this->actingAs($principal)
            ->deleteJson("/principal/forms/records/{$recordId}")
            ->assertOk();

        $this->assertSoftDeleted('school_form_records', ['id' => $recordId]);
    }

    public function test_principal_cannot_access_another_schools_form_record(): void
    {
        [$schoolA, $principalA] = $this->createPrincipalWithSchool('مدرسة أ');
        [$schoolB, $principalB] = $this->createPrincipalWithSchool('مدرسة ب');

        $recordA = SchoolFormRecord::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'department' => SchoolFormDepartment::TEACHING_LEARNING,
            'section' => 'timetable-waiting',
            'form_key' => SchoolFormKey::FORM_03_OPERATIONAL_READINESS,
            'form_code' => '03',
            'title' => 'متابعة الجاهزية التشغيلية',
            'status' => 'draft',
            'payload' => [],
        ]);

        // Cross-school show, update, delete must all return 403
        $this->actingAs($principalB)
            ->getJson("/principal/forms/records/{$recordA->id}")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->putJson("/principal/forms/records/{$recordA->id}", [
                'form_key' => SchoolFormKey::FORM_03_OPERATIONAL_READINESS->value,
                'status' => 'issued',
            ])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/forms/records/{$recordA->id}")
            ->assertForbidden();

        // Cross-school index returns empty
        $this->actingAs($principalB)
            ->getJson('/principal/forms/records')
            ->assertOk()
            ->assertJsonCount(0, 'records');
    }

    public function test_invalid_form_key_is_rejected(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->postJson('/principal/forms/records', [
                'form_key' => 'non_existent_form',
                'status' => 'draft',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['form_key']);
    }

    public function test_all_school_form_keys_have_valid_metadata_and_all_15_section_pages_render(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        // Verify every enum key has non-empty code, label, department, section (61 principal + 11 VP + 5 counselor + 11 admin staff forms)
        $this->assertCount(88, SchoolFormKey::cases());
        foreach (SchoolFormKey::cases() as $key) {
            $this->assertNotEmpty($key->code());
            $this->assertNotEmpty($key->label());
            $this->assertNotEmpty($key->section());
            $this->assertInstanceOf(SchoolFormDepartment::class, $key->department());
        }

        // Verify all 15 sub-page routes return 200 for authenticated principal
        $routes = [
            '/principal/teaching-learning/timetable-waiting',
            '/principal/teaching-learning/curriculum-resources',
            '/principal/teaching-learning/achievement-exams',
            '/principal/human-resources/performance-visits',
            '/principal/human-resources/training-plc',
            '/principal/human-resources/staff-affairs',
            '/principal/finance-facilities/budget-custody',
            '/principal/finance-facilities/building-maintenance',
            '/principal/finance-facilities/safety-emergency',
            '/principal/finance-facilities/canteen',
            '/principal/student-affairs/behavior-attendance',
            '/principal/student-affairs/guidance-care',
            '/principal/student-affairs/activities',
            '/principal/student-affairs/community-partnership',
            '/principal/planning-governance/meetings-quality',
        ];

        foreach ($routes as $url) {
            $this->actingAs($principal)->get($url)->assertOk();
        }
    }
}
