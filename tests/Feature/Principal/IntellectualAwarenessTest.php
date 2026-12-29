<?php

namespace Tests\Feature\Principal;

use App\Enums\AwarenessCaseStatus;
use App\Enums\AwarenessPlanStatus;
use App\Enums\AwarenessTargetGroup;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\IaAuditLog;
use App\Models\IaBulletin;
use App\Models\IaCase;
use App\Models\IaPlanWeek;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IntellectualAwarenessTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_access_intellectual_awareness_and_toolkit_toggle_enforces_access(): void
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك للوعي الفكري',
            'email' => 'ia-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get('/principal/intellectual-awareness')
            ->assertOk();

        $this->actingAs($principal)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::INTELLECTUAL_AWARENESS->value, [
                'is_enabled' => false,
                'allowed_roles' => [UserRole::COUNSELOR->value],
                'allowed_user_ids' => [],
            ])
            ->assertOk();

        $this->actingAs($principal)
            ->get('/principal/intellectual-awareness')
            ->assertForbidden();
    }

    public function test_auto_seeding_and_full_api_workflow_with_tenant_isolation(): void
    {
        $schoolA = School::create(['name' => 'مدرسة أ', 'email' => 'ia-a-' . uniqid() . '@example.test', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة ب', 'email' => 'ia-b-' . uniqid() . '@example.test', 'is_active' => true]);

        $principalA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::PRINCIPAL]);
        $principalB = User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::PRINCIPAL]);

        // 1. First data fetch auto-seeds 36 weeks, 20 scenarios, 100 bulletins, 4 crisis templates
        $this->actingAs($principalA)
            ->getJson('/principal/intellectual-awareness/data')
            ->assertOk()
            ->assertJsonPath('kpis.weeks_total', 36)
            ->assertJsonPath('kpis.scenarios_count', 20)
            ->assertJsonPath('kpis.bulletins_count', 100)
            ->assertJsonCount(4, 'crisis_templates');

        // 2. Update week 1 to completed (and verify School B gets 403)
        $week1 = IaPlanWeek::where('school_id', $schoolA->id)->where('week_number', 1)->firstOrFail();

        $this->actingAs($principalB)
            ->putJson("/principal/intellectual-awareness/weeks/{$week1->id}", [
                'status' => AwarenessPlanStatus::COMPLETED->value,
            ])
            ->assertForbidden();

        $this->actingAs($principalA)
            ->putJson("/principal/intellectual-awareness/weeks/{$week1->id}", [
                'status' => AwarenessPlanStatus::COMPLETED->value,
                'notes' => 'تم التنفيذ في الاصطفاف الصباحي',
            ])
            ->assertOk();

        // 3. Create custom scenario
        $this->actingAs($principalA)
            ->postJson('/principal/intellectual-awareness/scenarios', [
                'title' => 'التحقق من الأخبار العاجلة',
                'stage' => 'الثانوية',
                'question' => 'كيف نتحقق من مصدر الخبر؟',
                'takeaway' => 'نرجع للمصادر الرسمية فقط.',
            ])
            ->assertCreated();

        // 4. Dispatch bulletin #1
        $bulletin1 = IaBulletin::where('school_id', $schoolA->id)->where('sequence_no', 1)->firstOrFail();
        $this->actingAs($principalA)
            ->postJson("/principal/intellectual-awareness/bulletins/{$bulletin1->id}/dispatch", [
                'channel' => 'whatsapp',
            ])
            ->assertOk()
            ->assertJsonPath('dispatched_count', 1);

        // 5. Record monthly survey
        $this->actingAs($principalA)
            ->postJson('/principal/intellectual-awareness/surveys', [
                'month_number' => 1,
                'month_label' => 'محرم',
                'target_group' => AwarenessTargetGroup::STUDENTS->value,
                'responses_count' => 150,
                'satisfaction_pct' => 94,
            ])
            ->assertCreated();

        // 6. Store & update confidential archive case (with auto-anonymized code)
        $caseRes = $this->actingAs($principalA)
            ->postJson('/principal/intellectual-awareness/cases', [
                'student_name' => 'طالب تجريبي',
                'grade' => 'الثالث متوسط',
                'action_taken' => 'جلسة توعية فردية',
                'status' => AwarenessCaseStatus::IN_FOLLOWUP->value,
            ])
            ->assertCreated()
            ->assertJsonPath('case.case_code', 'CS-101');

        $caseId = (int) $caseRes->json('case.id');
        $this->actingAs($principalB)
            ->putJson("/principal/intellectual-awareness/cases/{$caseId}", [
                'status' => AwarenessCaseStatus::CLOSED_SUCCESSFULLY->value,
            ])
            ->assertForbidden();

        $this->actingAs($principalA)
            ->putJson("/principal/intellectual-awareness/cases/{$caseId}", [
                'status' => AwarenessCaseStatus::CLOSED_SUCCESSFULLY->value,
            ])
            ->assertOk();

        // 7. Log crisis action & verify audit trail recorded all 7 events
        $this->actingAs($principalA)
            ->postJson('/principal/intellectual-awareness/crises/log', [
                'template_code' => 'CR-01',
                'title' => 'بيان توضيحي حول مقطع فيديو مجتزأ',
                'summary' => 'تم إرسال البيان التوضيحي لأولياء الأمور.',
            ])
            ->assertCreated();

        $this->assertEquals(7, IaAuditLog::where('school_id', $schoolA->id)->count());
        $this->assertEquals(AwarenessCaseStatus::CLOSED_SUCCESSFULLY, IaCase::find($caseId)->status);
    }
}
