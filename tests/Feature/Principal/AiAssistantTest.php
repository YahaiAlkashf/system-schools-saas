<?php

namespace Tests\Feature\Principal;

use App\Enums\AiToolType;
use App\Enums\BillingCycle;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiAssistantTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_generate_via_gemini_api_and_monthly_plan_quota_is_enforced(): void
    {
        config([
            'services.gemini.api_key' => 'test-gemini-key',
            'services.gemini.model' => 'gemini-2.5-flash',
        ]);

        Http::fake([
            'https://generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [
                    ['content' => ['parts' => [['text' => 'محتوى إذاعي متكامل مولد بواسطة Gemini']]]],
                ],
                'usageMetadata' => ['totalTokenCount' => 650],
            ], 200),
        ]);

        $plan = SubscriptionPlan::create([
            'name' => 'باقة تجريبية محدودة',
            'billing_cycle' => BillingCycle::MONTHLY,
            'price' => 299,
            'max_students' => 500,
            'ai_monthly_limit' => 2,
            'is_active' => true,
        ]);

        $school = School::create([
            'name' => 'مدرسة الذكاء',
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'is_active' => true,
            'subscription_plan_id' => $plan->id,
        ]);

        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        $this->actingAs($principal)->get('/principal/ai-assistant')->assertOk();

        // Request 1 -> 201 (used 1/2)
        $res1 = $this->actingAs($principal)
            ->postJson('/principal/ai-assistant/generate', [
                'tool_type' => AiToolType::SCHOOL_RADIO->value,
                'title' => 'الانضباط المدرسي',
                'details' => 'إذاعة للمرحلة الثانوية',
            ])
            ->assertCreated()
            ->assertJsonPath('generation.provider_mode', 'gemini')
            ->assertJsonPath('generation.tokens_used', 650)
            ->assertJsonPath('quota.used', 1)
            ->assertJsonPath('quota.remaining', 1);

        // Request 2 -> 201 (used 2/2)
        $this->actingAs($principal)
            ->postJson('/principal/ai-assistant/generate', [
                'tool_type' => AiToolType::LEARNING_LOSS_PLAN->value,
                'title' => 'خطة الفاقد للرياضيات',
                'details' => 'مهارات المعادلات الخطية',
            ])
            ->assertCreated()
            ->assertJsonPath('quota.exceeded', true);

        // Request 3 -> 429 Too Many Requests (monthly plan limit reached!)
        $this->actingAs($principal)
            ->postJson('/principal/ai-assistant/generate', [
                'tool_type' => AiToolType::OFFICIAL_REPORT->value,
                'title' => 'تقرير ثالث',
                'details' => 'يجب أن يُرفض لتجاوز الحد الشهري',
            ])
            ->assertStatus(429);

        // Delete generation
        $genId = $res1->json('generation.id');
        $this->actingAs($principal)->deleteJson("/principal/ai-assistant/{$genId}")->assertOk();
    }

    public function test_principal_cannot_delete_other_school_ai_generation(): void
    {
        $schoolA = School::create(['name' => 'أ', 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $schoolB = School::create(['name' => 'ب', 'stage' => 'الثانوية', 'city' => 'جدة', 'is_active' => true]);
        $principalB = User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::PRINCIPAL]);

        $gen = SchoolAiGeneration::create([
            'school_id' => $schoolA->id,
            'tool_type' => AiToolType::OFFICIAL_REPORT,
            'title' => 'تقرير أ',
            'output_text' => 'نص',
            'usage_month' => now()->format('Y-m'),
        ]);

        $this->actingAs($principalB)->deleteJson("/principal/ai-assistant/{$gen->id}")->assertForbidden();
    }
}
