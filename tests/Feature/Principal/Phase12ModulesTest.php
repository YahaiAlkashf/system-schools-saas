<?php

namespace Tests\Feature\Principal;

use App\Enums\EarlyChildhoodDomain;
use App\Enums\EarlyChildhoodMastery;
use App\Enums\SpecializedLabTrack;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase12ModulesTest extends TestCase
{
    use RefreshDatabase;

    private function makePrincipal(): array
    {
        $school = School::create([
            'name' => 'مدارس مِدراك الحديثة',
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $user];
    }

    public function test_family_irtiqaa_card_generation_public_view_whatsapp_and_isolation(): void
    {
        config(['services.gowa.url' => '']);

        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/family-irtiqaa')
            ->assertOk();

        $res = $this->actingAs($principalA)
            ->postJson('/principal/family-irtiqaa', [
                'student_name' => 'ريان بن عبدالله الغامدي',
                'classroom_name' => 'خامس ابتدائي / ب',
                'parent_phone' => '0552223344',
                'period_label' => 'الأسبوع الخامس — الفصل الأول',
                'academic_rating' => 5,
                'behavior_rating' => 5,
                'attendance_rating' => 4,
                'strengths' => 'متميز في القراءة والعمل الجماعي.',
                'improvement_areas' => 'الاهتمام بتنظيم وقت المذاكرة اليومي.',
            ])
            ->assertCreated();

        $cardId = $res->json('card.id');
        $shareToken = $res->json('card.share_token');
        $this->assertNotEmpty($shareToken);

        // Public parent card accessible without login
        $this->get("/irtiqaa/card/{$shareToken}")->assertOk();

        // Send via WhatsApp (sandbox)
        $waRes = $this->actingAs($principalA)
            ->postJson("/principal/family-irtiqaa/{$cardId}/send-whatsapp")
            ->assertOk();
        $this->assertNotEmpty($waRes->json('whatsapp_sent_at'));

        // List endpoint
        $this->actingAs($principalA)
            ->getJson('/principal/family-irtiqaa/records')
            ->assertOk()
            ->assertJsonPath('stats.total_cards', 1)
            ->assertJsonPath('stats.sent_whatsapp', 1);

        // Cross-school isolation
        $this->actingAs($principalB)
            ->postJson("/principal/family-irtiqaa/{$cardId}/send-whatsapp")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/family-irtiqaa/{$cardId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/family-irtiqaa/{$cardId}")
            ->assertOk();
    }

    public function test_early_childhood_lab_crud_seed_and_isolation(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/early-childhood')
            ->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/early-childhood/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 4);

        // Idempotent
        $this->actingAs($principalA)
            ->postJson('/principal/early-childhood/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 0);

        $res = $this->actingAs($principalA)
            ->postJson('/principal/early-childhood', [
                'child_name' => 'ليان الزهراني',
                'age_group' => '4-5 سنوات',
                'domain' => EarlyChildhoodDomain::SENSORY_MOTOR->value,
                'activity_title' => 'تشكيل الحروف بالصلصال الطبي',
                'mastery_level' => EarlyChildhoodMastery::MASTERED->value,
                'sensory_tools' => 'صلصال آمن، بطاقات حروف بارزة',
                'activity_date' => '2026-12-14',
            ])
            ->assertCreated();

        $actId = $res->json('activity.id');

        $this->actingAs($principalA)
            ->getJson('/principal/early-childhood/records')
            ->assertOk()
            ->assertJsonPath('stats.total', 5);

        $this->actingAs($principalB)
            ->deleteJson("/principal/early-childhood/{$actId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/early-childhood/{$actId}")
            ->assertOk();
    }

    public function test_specialized_labs_crud_seed_and_isolation(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/specialized-labs')
            ->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/specialized-labs/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 3);

        $res = $this->actingAs($principalA)
            ->postJson('/principal/specialized-labs', [
                'track' => SpecializedLabTrack::ENGLISH_IELTS->value,
                'title' => 'تدريب الاستماع الأكاديمي IELTS Listening Section 1',
                'level_badge' => 'B1 → B2',
                'target_grade' => 'ثالث ثانوي',
                'objective' => 'تمييز التفاصيل الدقيقة والأرقام في المحادثات اليومية.',
                'procedure_steps' => 'الاستماع للمقطع مرتين ثم مراجعة الإجابات النموذجية.',
            ])
            ->assertCreated();

        $modId = $res->json('module.id');

        $this->actingAs($principalA)
            ->getJson('/principal/specialized-labs/records')
            ->assertOk()
            ->assertJsonPath('stats.total', 4)
            ->assertJsonPath('stats.english_ielts', 2);

        $this->actingAs($principalB)
            ->deleteJson("/principal/specialized-labs/{$modId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/specialized-labs/{$modId}")
            ->assertOk();
    }
}
