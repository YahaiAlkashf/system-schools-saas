<?php

namespace Tests\Feature\Principal;

use App\Enums\DailyOpsStatus;
use App\Enums\ProfessionalBagSection;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase14ModulesTest extends TestCase
{
    use RefreshDatabase;

    private function makePrincipal(): array
    {
        $school = School::create([
            'name' => 'ثانوية مِدراك المتقدمة',
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $user];
    }

    public function test_daily_operations_room_and_ai_governor_score(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)->get('/principal/daily-operations')->assertOk();

        $res = $this->actingAs($principalA)
            ->postJson('/principal/daily-operations', [
                'log_date' => '2026-12-18',
                'stage_name' => 'المرحلة الثانوية',
                'present_count' => 380,
                'absent_count' => 20,
                'late_count' => 6,
                'discipline_incidents' => 1,
                'status' => DailyOpsStatus::WARNING->value,
                'notes' => 'متابعة طابور الصباح.',
            ])
            ->assertCreated();

        $logId = $res->json('log.id');

        $dataRes = $this->actingAs($principalA)
            ->getJson('/principal/daily-operations/data')
            ->assertOk()
            ->assertJsonPath('governor.attendance_rate', 95);
        $this->assertGreaterThan(0, $dataRes->json('governor.score'));

        $this->actingAs($principalB)
            ->deleteJson("/principal/daily-operations/{$logId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/daily-operations/{$logId}")
            ->assertOk();
    }

    public function test_professional_bag_crud_seed_and_isolation(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)->get('/principal/professional-bag')->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/professional-bag/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 3);

        $res = $this->actingAs($principalA)
            ->postJson('/principal/professional-bag', [
                'section' => ProfessionalBagSection::PROFESSIONAL_DEV->value,
                'target_person_name' => 'أ. عبدالله الغامدي',
                'title' => 'دورة تصميم الاختبارات الإلكترونية',
                'completion_pct' => 80,
            ])
            ->assertCreated();

        $itemId = $res->json('item.id');

        $this->actingAs($principalA)
            ->getJson('/principal/professional-bag/records')
            ->assertOk()
            ->assertJsonPath('stats.total', 4);

        $this->actingAs($principalB)
            ->deleteJson("/principal/professional-bag/{$itemId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/professional-bag/{$itemId}")
            ->assertOk();
    }

    public function test_evidence_matrix_and_23_innovative_kpis(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)->get('/principal/evidence-matrix')->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/evidence-matrix/seed-innovative')
            ->assertOk()
            ->assertJsonPath('created', 23);

        $dataRes = $this->actingAs($principalA)
            ->getJson('/principal/evidence-matrix/data')
            ->assertOk()
            ->assertJsonPath('stats.innovative_count', 23);

        $kpiId = $dataRes->json('innovative.0.id');

        $this->actingAs($principalB)
            ->putJson("/principal/evidence-matrix/innovative/{$kpiId}", ['score_pct' => 99])
            ->assertForbidden();

        $this->actingAs($principalA)
            ->putJson("/principal/evidence-matrix/innovative/{$kpiId}", ['score_pct' => 99])
            ->assertOk();
    }

    public function test_school_fund_17_axes_seed_update_and_isolation(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)->get('/principal/school-fund-axes')->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/school-fund-axes/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 17);

        $dataRes = $this->actingAs($principalA)
            ->getJson('/principal/school-fund-axes/data')
            ->assertOk()
            ->assertJsonPath('stats.total_axes', 17);

        $axisId = $dataRes->json('axes.0.id');

        $this->actingAs($principalB)
            ->putJson("/principal/school-fund-axes/{$axisId}", [
                'allocated_amount' => 5000,
                'spent_amount' => 1200,
                'is_approved' => true,
            ])
            ->assertForbidden();

        $this->actingAs($principalA)
            ->putJson("/principal/school-fund-axes/{$axisId}", [
                'allocated_amount' => 5000,
                'spent_amount' => 1200,
                'committee_decision' => 'معتمد من لجنة الصندوق',
                'is_approved' => true,
            ])
            ->assertOk();

        $this->actingAs($principalA)
            ->getJson('/principal/school-fund-axes/data')
            ->assertOk()
            ->assertJsonPath('stats.approved_axes', 1)
            ->assertJsonPath('stats.total_allocated', 5000);
    }
}
