<?php

namespace Tests\Feature\Principal;

use App\Enums\EtecDomain;
use App\Enums\EtecMaturityLevel;
use App\Enums\ImprovementActionStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolEtecIndicator;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SchoolExcellenceTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة التميز'): array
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

    public function test_principal_can_view_excellence_page_and_seed_16_default_etec_indicators(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->get('/principal/excellence')
            ->assertOk();

        $this->actingAs($principal)
            ->postJson('/principal/excellence/seed-defaults', ['academic_year' => '1447-1448'])
            ->assertOk()
            ->assertJsonPath('created', 52);

        $dataRes = $this->actingAs($principal)
            ->getJson('/principal/excellence/data?academic_year=1447-1448')
            ->assertOk();

        $this->assertEquals(52, $dataRes->json('summary.total_indicators'));
        $this->assertCount(4, $dataRes->json('domain_scores'));
    }

    public function test_principal_can_manage_indicators_evidences_actions_and_export_csv(): void
    {
        Storage::fake('public');
        [, $principal] = $this->createPrincipalWithSchool();

        // 1. Store custom indicator
        $indRes = $this->actingAs($principal)
            ->postJson('/principal/excellence/indicators', [
                'academic_year' => '1447-1448',
                'domain' => EtecDomain::LEARNING_OUTCOMES->value,
                'code' => '3-9-1',
                'title' => 'تحسن متوسط درجات نافس في الرياضيات',
                'maturity_level' => EtecMaturityLevel::PROGRESSING->value,
                'score_pct' => 84,
                'target_pct' => 92,
                'owner_name' => 'لجنة نافس',
            ])
            ->assertCreated();

        $indicatorId = $indRes->json('indicator.id');

        // 2. Update indicator score
        $this->actingAs($principal)
            ->putJson("/principal/excellence/indicators/{$indicatorId}", [
                'maturity_level' => EtecMaturityLevel::EXCELLING->value,
                'score_pct' => 94,
            ])
            ->assertOk()
            ->assertJsonPath('indicator.score_pct', 94);

        // 3. Upload digital evidence
        $evRes = $this->actingAs($principal)
            ->post('/principal/excellence/evidences', [
                'indicator_id' => $indicatorId,
                'title' => 'تقرير نتائج الاختبار المحاكي',
                'evidence_date' => '2026-12-05',
                'file' => UploadedFile::fake()->create('nafes-report.pdf', 100, 'application/pdf'),
            ])
            ->assertCreated();

        $evidenceId = $evRes->json('evidence.id');

        // 4. Store & update improvement action
        $actionRes = $this->actingAs($principal)
            ->postJson('/principal/excellence/actions', [
                'academic_year' => '1447-1448',
                'indicator_id' => $indicatorId,
                'domain' => EtecDomain::LEARNING_OUTCOMES->value,
                'action_title' => 'تطبيق خطة تدريبية مكثفة لمهارات نافس',
                'responsible_name' => 'وكيل الشؤون التعليمية',
                'status' => ImprovementActionStatus::IN_PROGRESS->value,
                'progress_pct' => 40,
            ])
            ->assertCreated();

        $actionId = $actionRes->json('action.id');

        $this->actingAs($principal)
            ->putJson("/principal/excellence/actions/{$actionId}", [
                'status' => ImprovementActionStatus::COMPLETED->value,
                'progress_pct' => 100,
            ])
            ->assertOk()
            ->assertJsonPath('action.progress_pct', 100);

        // 5. Export CSV
        $this->actingAs($principal)
            ->get('/principal/excellence/export')
            ->assertOk();

        // 6. Delete evidence, action, indicator
        $this->actingAs($principal)->deleteJson("/principal/excellence/evidences/{$evidenceId}")->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/excellence/actions/{$actionId}")->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/excellence/indicators/{$indicatorId}")->assertOk();
    }

    public function test_principal_cannot_modify_other_school_indicator(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('المدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('المدرسة ب');

        $indicator = SchoolEtecIndicator::create([
            'school_id' => $schoolA->id,
            'academic_year' => '1447-1448',
            'domain' => EtecDomain::SCHOOL_ADMINISTRATION,
            'code' => '1-1-1',
            'title' => 'مؤشر مدرسة أ',
            'maturity_level' => EtecMaturityLevel::STARTING,
            'score_pct' => 60,
        ]);

        $this->actingAs($principalB)
            ->putJson("/principal/excellence/indicators/{$indicator->id}", ['score_pct' => 99])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/excellence/indicators/{$indicator->id}")
            ->assertForbidden();
    }
}
