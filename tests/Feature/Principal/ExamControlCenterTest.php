<?php

namespace Tests\Feature\Principal;

use App\Enums\ExamControlImportSource;
use App\Enums\ExamControlRecordStatus;
use App\Enums\ExamControlTerm;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolBagRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExamControlCenterTest extends TestCase
{
    use RefreshDatabase;

    public function test_exam_control_center_full_workflow_auditor_and_tenant_isolation(): void
    {
        $schoolA = School::create(['name' => 'مدرسة الكنترول أ', 'email' => 'ex-a-' . uniqid() . '@example.test', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة الكنترول ب', 'email' => 'ex-b-' . uniqid() . '@example.test', 'is_active' => true]);

        $principalA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::PRINCIPAL]);
        $principalB = User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::PRINCIPAL]);

        // 1. Catalog loads 14 sections & 110+ forms
        $this->actingAs($principalA)
            ->getJson('/principal/exam-control/data')
            ->assertOk()
            ->assertJsonPath('summary.sections_count', 14);

        // 2. Save unified metadata
        $this->actingAs($principalA)
            ->postJson('/principal/exam-control/meta', [
                'academic_year' => '1448هـ',
                'term' => ExamControlTerm::FIRST->value,
                'committee_chair' => 'أ. عبدالله السبيعي',
                'control_head' => 'أ. فهد العتيبي',
                'total_students' => 100,
                'total_halls' => 5,
                'total_proctors' => 10,
            ])
            ->assertOk()
            ->assertJsonPath('settings.total_students', 100);

        // 3. Save an exam control record with mismatched attendance & papers -> auditor flags 2 errors
        $recRes = $this->actingAs($principalA)
            ->postJson('/principal/exam-control/records', [
                'subbag_id' => 'sec5',
                'record_code' => 'EX-039',
                'record_title' => 'كشف رصد الحضور والغياب اليومي',
                'status' => ExamControlRecordStatus::APPROVED->value,
                'meta' => [
                    'present_count' => 92,
                    'absent_count' => 5, // 92 + 5 = 97 != 100 -> ATT-MISMATCH
                    'papers_count' => 90, // 90 != 92 -> PAPERS-MISMATCH
                ],
            ])
            ->assertCreated();

        $recordId = (int) $recRes->json('record.id');
        $this->assertEquals('05', SchoolBagRecord::find($recordId)->bag_id);

        $auditData = $this->actingAs($principalA)
            ->getJson('/principal/exam-control/data')
            ->assertOk()
            ->json('audit.issues');

        $codes = array_column($auditData, 'code');
        $this->assertContains('ATT-MISMATCH', $codes);
        $this->assertContains('PAPERS-MISMATCH', $codes);

        // 4. Import Noor roster (3 students across 2 halls)
        $this->actingAs($principalA)
            ->postJson('/principal/exam-control/import', [
                'import_source' => ExamControlImportSource::NOOR->value,
                'raw_lines' => "محمد أحمد, أول ثانوي, قاعة 1\nخالد سعد, أول ثانوي, قاعة 1\nفيصل علي, ثاني ثانوي, قاعة 2",
            ])
            ->assertOk()
            ->assertJsonPath('imported_count', 3)
            ->assertJsonPath('settings.total_students', 3)
            ->assertJsonPath('settings.total_halls', 2);

        // 5. Tenant isolation: School B cannot delete School A's record
        $this->actingAs($principalB)
            ->deleteJson("/principal/exam-control/records/{$recordId}")
            ->assertForbidden();

        // 6. Toolkit 05 enforcement: disabling exams_assessment blocks /principal/exam-control/data
        $this->actingAs($principalA)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::EXAMS_ASSESSMENT->value, [
                'is_enabled' => false,
                'allowed_roles' => [UserRole::VICE_PRINCIPAL->value],
                'allowed_user_ids' => [],
            ])
            ->assertOk();

        $this->actingAs($principalA)
            ->getJson('/principal/exam-control/data')
            ->assertForbidden();
    }
}
