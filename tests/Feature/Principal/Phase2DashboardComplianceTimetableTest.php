<?php

namespace Tests\Feature\Principal;

use App\Enums\ComplianceCadence;
use App\Enums\ComplianceSlaStatus;
use App\Enums\EtecDomain;
use App\Enums\EtecMaturityLevel;
use App\Enums\TimetableApprovalStep;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\SchoolEtecIndicator;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase2DashboardComplianceTimetableTest extends TestCase
{
    use RefreshDatabase;

    private function seedSchoolAndPrincipal(): array
    {
        $school = School::create([
            'name' => 'ثانوية مِدراك للتميز',
            'ministry_code' => '449901',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'أ. مدير المدرسة',
        ]);

        return [$school, $principal];
    }

    public function test_principal_dashboard_returns_executive_widgets_data(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Principal/Dashboard')
                ->has('stats.staff_distribution', 12)
                ->has('stats.toolkits_readiness')
                ->has('stats.executive_alerts')
            );
    }

    public function test_compliance_sla_update_and_what_if_visit_simulator(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $domain = EtecDomain::cases()[0];
        $maturity = EtecMaturityLevel::cases()[0];

        $indicator = SchoolEtecIndicator::create([
            'school_id' => $school->id,
            'academic_year' => '1447-1448',
            'domain' => $domain,
            'code' => '1-1-1',
            'title' => 'تخطيط القيادة المدرسية',
            'maturity_level' => $maturity,
            'score_pct' => 80,
            'target_pct' => 95,
        ]);

        $this->actingAs($principal)
            ->putJson("/principal/excellence/indicators/{$indicator->id}/sla", [
                'cadence' => ComplianceCadence::WEEKLY->value,
                'sla_status' => ComplianceSlaStatus::OVERDUE->value,
                'due_date' => now()->addDays(5)->toDateString(),
            ])
            ->assertOk()
            ->assertJsonPath('indicator.sla_status', ComplianceSlaStatus::OVERDUE->value);

        $sim = $this->actingAs($principal)
            ->postJson('/principal/excellence/simulate-visit', [
                'visit_date' => now()->addDays(14)->toDateString(),
                'boosts' => [$domain->value => 15],
            ])
            ->assertOk();

        $this->assertEquals(80, $sim->json('current_overall'));
        $this->assertEquals(95, $sim->json('simulated_overall'));
        $this->assertEquals(1, $sim->json('overdue_sla_count'));
        $this->assertEquals(1, $sim->json('missing_evidence_count'));
    }

    public function test_timetable_fairness_audit_approval_workflow_and_absence_simulator(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $teacherA = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER, 'name' => 'أ. معلم الرياضيات']);
        $teacherB = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER, 'name' => 'أ. معلم بديل']);

        $classroom = SchoolClassroom::create([
            'school_id' => $school->id,
            'name' => '1/أ',
            'grade' => 'الأول',
        ]);

        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classroom->id,
            'teacher_user_id' => $teacherA->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'الرياضيات',
        ]);

        $audit = $this->actingAs($principal)
            ->getJson('/principal/timetable/fairness-audit')
            ->assertOk();

        $this->assertTrue($audit->json('passed'));
        $this->assertEquals(7, $audit->json('total_criteria'));

        $advance = $this->actingAs($principal)
            ->postJson('/principal/timetable/approval/advance', [])
            ->assertOk();

        $this->assertEquals(TimetableApprovalStep::FAIRNESS_AUDIT->value, $advance->json('workflow.current_step'));

        $sim = $this->actingAs($principal)
            ->postJson('/principal/timetable/simulate-absence', [
                'teacher_user_id' => $teacherA->id,
                'day_of_week' => 0,
            ])
            ->assertOk();

        $this->assertEquals(1, $sim->json('affected_periods_count'));
        $this->assertEquals($teacherB->id, $sim->json('slots.0.recommended_substitutes.0.teacher_id'));
    }
}
