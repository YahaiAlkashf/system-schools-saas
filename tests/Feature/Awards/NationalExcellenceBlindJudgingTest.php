<?php

namespace Tests\Feature\Awards;

use App\Enums\AwardCompetitionTrack;
use App\Enums\AwardSubmissionStatus;
use App\Enums\UserRole;
use App\Models\AwardSubmission;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NationalExcellenceBlindJudgingTest extends TestCase
{
    use RefreshDatabase;

    public function test_blind_judging_blocks_same_school_detects_15_point_discrepancy_and_approves(): void
    {
        $schoolA = School::create(['name' => 'مدرسة التميز أ', 'ministry_code' => '440001', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة التميز ب', 'ministry_code' => '440002', 'is_active' => true]);

        $superAdmin = User::factory()->create(['role' => UserRole::SUPER_ADMIN, 'school_id' => null]);
        $principalA = User::factory()->create(['role' => UserRole::PRINCIPAL, 'school_id' => $schoolA->id]);

        $sameSchoolJudge = User::factory()->create(['role' => UserRole::JUDGE, 'school_id' => $schoolA->id, 'name' => 'محكم من نفس المدرسة']);
        $judge1 = User::factory()->create(['role' => UserRole::JUDGE, 'school_id' => $schoolB->id, 'name' => 'محكم سري 1']);
        $judge2 = User::factory()->create(['role' => UserRole::JUDGE, 'school_id' => null, 'name' => 'محكم سري 2']);

        // 1. Principal submits an entry -> generates blind_code
        $subRes = $this->actingAs($principalA)
            ->postJson('/principal/national-excellence/submissions', [
                'track' => AwardCompetitionTrack::DIGITAL_INNOVATION->value,
                'applicant_name' => 'فريق الابتكار',
                'title' => 'مبادرة التحول الرقمي الذكي',
                'summary' => 'ملخص تفصيلي للمبادرة وأثرها التعليمي.',
            ])
            ->assertCreated();

        $submissionId = $subRes->json('submission.id');
        $blindCode = $subRes->json('submission.blind_code');
        $this->assertStringStartsWith('BLIND-1448-', $blindCode);

        // 2. SuperAdmin CANNOT assign a judge from the SAME school (Conflict of interest)
        $this->actingAs($superAdmin)
            ->postJson("/super-admin/awards/submissions/{$submissionId}/assign-judge", [
                'judge_user_id' => $sameSchoolJudge->id,
            ])
            ->assertStatus(422);

        // 3. SuperAdmin assigns 2 independent judges
        $this->actingAs($superAdmin)
            ->postJson("/super-admin/awards/submissions/{$submissionId}/assign-judge", ['judge_user_id' => $judge1->id])
            ->assertCreated();
        $this->actingAs($superAdmin)
            ->postJson("/super-admin/awards/submissions/{$submissionId}/assign-judge", ['judge_user_id' => $judge2->id])
            ->assertCreated();

        // 4. Judge 1 visits Blind Portal -> school name & applicant name are HIDDEN
        $this->actingAs($judge1)
            ->get('/judge')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Judge/Dashboard')
                ->where('assignments.0.blind_code', $blindCode)
                ->missing('assignments.0.school_name')
                ->missing('assignments.0.applicant_name')
            );

        // 5. Judge 1 scores 92, Judge 2 scores 70 -> delta = 22 >= 15 => DISCREPANCY_FLAGGED!
        $this->actingAs($judge1)
            ->postJson("/judge/submissions/{$submissionId}/evaluate", [
                'criteria_scores' => ['innovation' => 23, 'impact' => 23, 'evidence' => 23, 'sustainability' => 23],
            ])
            ->assertOk();

        $this->actingAs($judge2)
            ->postJson("/judge/submissions/{$submissionId}/evaluate", [
                'criteria_scores' => ['innovation' => 17, 'impact' => 18, 'evidence' => 17, 'sustainability' => 18],
            ])
            ->assertOk();

        $submission = AwardSubmission::findOrFail($submissionId);
        $this->assertEquals(AwardSubmissionStatus::DISCREPANCY_FLAGGED, $submission->status);
        $this->assertEquals(22.0, (float) $submission->discrepancy_delta);

        // 6. Principal files electronic appeal MID-J11
        $this->actingAs($principalA)
            ->postJson("/principal/national-excellence/submissions/{$submissionId}/appeal", [
                'reason' => 'نطلب مراجعة فروقات التقييم المرجّح وفق الشواهد المرفقة.',
            ])
            ->assertCreated()
            ->assertJsonPath('appeal.form_code', 'MID-J11');

        // 7. SuperAdmin issues official approval decision MID-AWD-001
        $this->actingAs($superAdmin)
            ->postJson("/super-admin/awards/submissions/{$submissionId}/approve")
            ->assertOk()
            ->assertJsonPath('decision_code', 'MID-AWD-001')
            ->assertJsonPath('status', AwardSubmissionStatus::APPROVED->value);
    }
}
