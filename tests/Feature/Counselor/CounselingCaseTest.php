<?php

namespace Tests\Feature\Counselor;

use App\Enums\UserRole;
use App\Models\CounselingCase;
use App\Models\Counselor;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CounselingCaseTest extends TestCase
{
    use RefreshDatabase;

    private function createCounselorWithStudent(string $schoolName = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $counselor = User::factory()->create([
            'role' => UserRole::COUNSELOR,
            'school_id' => $school->id,
        ]);

        Counselor::create([
            'school_id' => $school->id,
            'user_id' => $counselor->id,
            'specialty' => 'التوجيه الطلابي',
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'سلمان فهد',
            'grade' => 'الثالث المتوسط',
            'classroom' => 'ب',
            'academic_year' => '1447-1448',
            'parent_phone' => '0500000011',
        ]);

        return [$school, $counselor, $student];
    }

    public function test_counselor_can_open_case_add_sessions_update_and_close_case(): void
    {
        [, $counselor, $student] = $this->createCounselorWithStudent();

        $this->actingAs($counselor)
            ->get('/counselor/cases')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Counselor/Cases'));

        // Open new case
        $createRes = $this->actingAs($counselor)->postJson('/counselor/cases', [
            'student_id' => $student->id,
            'category' => 'psychological',
            'severity' => 'high',
            'referral_source' => 'معلم',
            'summary' => 'قلق واضح أثناء الاختبارات وتراجع مفاجئ في المشاركة الصفية.',
            'intervention_plan' => 'جلسات دعم فردية وتنسيق مع ولي الأمر.',
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('case.status', CounselingCase::STATUS_OPEN);

        $caseId = $createRes->json('case.id');

        // Adding first session auto-transitions status from open -> in_progress
        $sessionRes = $this->actingAs($counselor)->postJson("/counselor/cases/{$caseId}/sessions", [
            'session_date' => '2026-12-07',
            'session_type' => 'individual',
            'notes' => 'تم بناء علاقة مهنية مريحة مع الطالب ومناقشة أسباب القلق.',
            'recommendations' => 'تدريب على تنظيم الوقت قبل الاختبار.',
            'next_session_date' => '2026-12-14',
        ]);

        $sessionRes->assertCreated()
            ->assertJsonPath('case_status', CounselingCase::STATUS_IN_PROGRESS);

        $sessionId = $sessionRes->json('session.id');

        // Show case returns sessions list
        $this->actingAs($counselor)
            ->getJson("/counselor/cases/{$caseId}")
            ->assertOk()
            ->assertJsonCount(1, 'case.sessions');

        // Close case sets closed_at
        $this->actingAs($counselor)
            ->putJson("/counselor/cases/{$caseId}", [
                'status' => CounselingCase::STATUS_CLOSED,
                'outcome_notes' => 'تحسّن ملحوظ واستقرار نفسي ودراسي.',
            ])
            ->assertOk()
            ->assertJsonPath('case.status', CounselingCase::STATUS_CLOSED);

        $this->assertNotNull(CounselingCase::findOrFail($caseId)->closed_at);

        // Delete session and case
        $this->actingAs($counselor)
            ->deleteJson("/counselor/cases/{$caseId}/sessions/{$sessionId}")
            ->assertOk();

        $this->actingAs($counselor)
            ->deleteJson("/counselor/cases/{$caseId}")
            ->assertOk();
    }

    public function test_counselor_cannot_access_other_school_confidential_cases(): void
    {
        [, $counselorA] = $this->createCounselorWithStudent('مدرسة أ');
        [, $counselorB, $studentB] = $this->createCounselorWithStudent('مدرسة ب');

        $caseB = $this->actingAs($counselorB)->postJson('/counselor/cases', [
            'student_id' => $studentB->id,
            'category' => 'family',
            'severity' => 'medium',
            'summary' => 'حالة أسرية سرية تابعة للمدرسة ب.',
        ])->assertCreated()->json('case.id');

        $this->actingAs($counselorA)
            ->getJson("/counselor/cases/{$caseB}")
            ->assertForbidden();

        $this->actingAs($counselorA)
            ->postJson("/counselor/cases/{$caseB}/sessions", [
                'session_date' => '2026-12-07',
                'session_type' => 'individual',
                'notes' => 'محاولة وصول غير مصرح بها',
            ])
            ->assertForbidden();

        $this->actingAs($counselorA)
            ->deleteJson("/counselor/cases/{$caseB}")
            ->assertForbidden();
    }
}
