<?php

namespace Tests\Feature\Principal;

use App\Enums\AiBillingScope;
use App\Enums\AiProviderType;
use App\Enums\AiToolType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use App\Models\SchoolAiSetting;
use App\Models\User;
use App\Services\AiGatewayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SchoolAiGatewayTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolAndPrincipal(int $quotaLimit = 1): array
    {
        $school = School::create([
            'name' => 'مدرسة الذكاء الاصطناعي',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
            'ai_monthly_limit_override' => $quotaLimit,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_principal_can_save_encrypted_school_ai_settings_and_delete_key(): void
    {
        [$school, $principal] = $this->createSchoolAndPrincipal();

        $res = $this->actingAs($principal)->putJson('/principal/settings/ai', [
            'provider' => AiProviderType::OPENAI->value,
            'api_key' => 'sk-test-secret-key-9876',
            'model' => 'gpt-4o-mini',
            'is_enabled' => true,
            'use_when_quota_exceeded' => true,
        ])->assertOk();

        $res->assertJsonPath('aiSetting.provider', 'openai')
            ->assertJsonPath('aiSetting.has_api_key', true)
            ->assertJsonPath('aiSetting.is_enabled', true);

        $this->assertStringEndsWith('9876', (string) $res->json('aiSetting.masked_api_key'));
        $this->assertStringNotContainsString('secret', (string) $res->json('aiSetting.masked_api_key'));

        $setting = SchoolAiSetting::where('school_id', $school->id)->firstOrFail();
        $this->assertSame('sk-test-secret-key-9876', $setting->api_key);

        $this->actingAs($principal)->deleteJson('/principal/settings/ai/key')
            ->assertOk()
            ->assertJsonPath('aiSetting.has_api_key', false)
            ->assertJsonPath('aiSetting.is_enabled', false);
    }

    public function test_ai_assistant_falls_back_to_school_key_when_platform_quota_is_exceeded(): void
    {
        Http::fake([
            'api.openai.com/*' => Http::response([
                'choices' => [
                    ['message' => ['content' => 'محتوى تم توليده بنجاح عبر مفتاح المدرسة الخاص.']],
                ],
                'usage' => ['total_tokens' => 42],
            ], 200),
        ]);

        [$school, $principal] = $this->createSchoolAndPrincipal(1);

        // Exhaust platform monthly quota (1 of 1 used)
        SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $principal->id,
            'tool_type' => AiToolType::OFFICIAL_REPORT,
            'title' => 'تقرير سابق',
            'prompt_summary' => 'ملخص',
            'output_text' => 'نص سابق',
            'tokens_used' => 20,
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => 'gemini',
            'key_source' => 'platform',
        ]);

        // Without school key -> 429 blocked
        $this->actingAs($principal)->postJson('/principal/ai-assistant/generate', [
            'tool_type' => AiToolType::OFFICIAL_REPORT->value,
            'title' => 'تقرير جديد',
            'details' => 'تفاصيل التقرير الجديد',
        ])->assertStatus(429);

        // Enable school's own OpenAI key
        SchoolAiSetting::create([
            'school_id' => $school->id,
            'provider' => AiProviderType::OPENAI,
            'api_key' => 'sk-school-own-key-1234',
            'model' => 'gpt-4o-mini',
            'is_enabled' => true,
            'use_when_quota_exceeded' => true,
        ]);

        // Now request succeeds using the school's own key & does NOT increase platform quota used count
        $res = $this->actingAs($principal)->postJson('/principal/ai-assistant/generate', [
            'tool_type' => AiToolType::OFFICIAL_REPORT->value,
            'title' => 'تقرير بمفتاح المدرسة',
            'details' => 'تفاصيل التقرير',
        ])->assertCreated();

        $res->assertJsonPath('generation.key_source', 'school')
            ->assertJsonPath('generation.provider_mode', 'openai')
            ->assertJsonPath('quota.used', 1)
            ->assertJsonPath('quota.school_key_used', 1);
    }

    public function test_school_only_billing_scope_requires_school_key(): void
    {
        [$school] = $this->createSchoolAndPrincipal(100);
        $gateway = app(AiGatewayService::class);

        $blocked = $gateway->resolveRoute($school, AiBillingScope::SCHOOL_ONLY, false);
        $this->assertFalse($blocked['allowed']);
        $this->assertSame('school_key_required', $blocked['error_code']);

        SchoolAiSetting::create([
            'school_id' => $school->id,
            'provider' => AiProviderType::GEMINI,
            'api_key' => 'AIza-school-key',
            'model' => 'gemini-2.5-flash',
            'is_enabled' => true,
            'use_when_quota_exceeded' => true,
        ]);

        $allowed = $gateway->resolveRoute($school->fresh('aiSetting'), AiBillingScope::SCHOOL_ONLY, false);
        $this->assertTrue($allowed['allowed']);
        $this->assertSame('school', $allowed['key_source']);
    }

    public function test_ssrf_internal_and_non_https_base_urls_are_blocked(): void
    {
        [, $principal] = $this->createSchoolAndPrincipal();

        $unsafeUrls = [
            'http://127.0.0.1:3000',
            'https://127.0.0.1/v1',
            'https://169.254.169.254/latest/meta-data',
            'https://localhost/v1',
            'https://10.0.0.5/v1',
            'https://192.168.1.10/v1',
            'http://api.openai.com/v1',
        ];

        foreach ($unsafeUrls as $unsafeUrl) {
            $this->actingAs($principal)->putJson('/principal/settings/ai', [
                'provider' => AiProviderType::OPENAI_COMPATIBLE->value,
                'api_key' => 'sk-test-key',
                'model' => 'gpt-4o-mini',
                'base_url' => $unsafeUrl,
                'is_enabled' => true,
                'use_when_quota_exceeded' => true,
            ])->assertStatus(422)
                ->assertJsonValidationErrors(['base_url']);

            $this->actingAs($principal)->postJson('/principal/settings/ai/test', [
                'provider' => AiProviderType::OPENAI_COMPATIBLE->value,
                'api_key' => 'sk-test-key',
                'model' => 'gpt-4o-mini',
                'base_url' => $unsafeUrl,
            ])->assertStatus(422)
                ->assertJsonValidationErrors(['base_url']);
        }

        // Direct service-level guard also rejects internal URLs
        $gateway = app(AiGatewayService::class);
        $result = $gateway->completePrompt([
            'provider' => AiProviderType::OPENAI_COMPATIBLE,
            'api_key' => 'sk-test-key',
            'model' => 'gpt-4o-mini',
            'base_url' => 'http://127.0.0.1:3000',
        ], 'ping');

        $this->assertFalse($result['ok']);
        $this->assertNotEmpty($result['error']);
    }
}
