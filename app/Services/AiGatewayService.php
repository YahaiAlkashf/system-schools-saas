<?php

namespace App\Services;

use App\Enums\AiBillingScope;
use App\Enums\AiProviderType;
use App\Models\School;
use App\Models\SchoolAiSetting;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class AiGatewayService
{
    public function isPlatformConfigured(): bool
    {
        return ! empty(config('services.gemini.api_key'));
    }

    /**
     * Decide whether the given school + billing scope should use the platform key or the school's own key.
     *
     * @return array{
     *   allowed: bool,
     *   key_source: 'platform'|'school'|null,
     *   provider: AiProviderType|null,
     *   api_key: string|null,
     *   model: string|null,
     *   base_url: string|null,
     *   error_code: string|null,
     *   error_message: string|null
     * }
     */
    public function resolveRoute(
        School $school,
        AiBillingScope $scope,
        bool $platformQuotaExceeded
    ): array {
        $setting = $school->relationLoaded('aiSetting')
            ? $school->aiSetting
            : $school->aiSetting()->first();

        $schoolUsable = $setting !== null && $setting->isUsable();

        if ($scope === AiBillingScope::SCHOOL_ONLY) {
            if (! $schoolUsable) {
                return [
                    'allowed' => false,
                    'key_source' => null,
                    'provider' => null,
                    'api_key' => null,
                    'model' => null,
                    'base_url' => null,
                    'error_code' => 'school_key_required',
                    'error_message' => 'هذه الميزة تتطلب ربط مفتاح الذكاء الاصطناعي الخاص بمدرستك من صفحة الإعدادات.',
                ];
            }

            return $this->buildSchoolRoute($setting);
        }

        if ($scope === AiBillingScope::PLATFORM_ONLY) {
            if ($platformQuotaExceeded) {
                return [
                    'allowed' => false,
                    'key_source' => null,
                    'provider' => null,
                    'api_key' => null,
                    'model' => null,
                    'base_url' => null,
                    'error_code' => 'quota_exceeded',
                    'error_message' => 'بلغت المدرسة الحد الشهري المسموح لباقة المنصة. يرجى الترقية لباقة أعلى.',
                ];
            }

            return $this->buildPlatformRoute();
        }

        // PLATFORM_WITH_SCHOOL_FALLBACK (default):
        if (! $platformQuotaExceeded) {
            return $this->buildPlatformRoute();
        }

        if ($schoolUsable && $setting->use_when_quota_exceeded) {
            return $this->buildSchoolRoute($setting);
        }

        return [
            'allowed' => false,
            'key_source' => null,
            'provider' => null,
            'api_key' => null,
            'model' => null,
            'base_url' => null,
            'error_code' => 'quota_exceeded',
            'error_message' => 'بلغت المدرسة الحد الشهري للباقة. يمكنك الترقية لباقة أعلى أو ربط مفتاح الذكاء الاصطناعي الخاص بمدرستك من الإعدادات للمتابعة فوراً.',
        ];
    }

    /**
     * Execute a text (or multimodal text + image) prompt against the resolved provider & credentials.
     *
     * @param  array{provider: AiProviderType|null, api_key: string|null, model: string|null, base_url: string|null}  $route
     * @param  array{mime_type: string, base64: string}|null  $image
     * @return array{ok: bool, text: string, tokens_used: int, provider_mode: string, model_used: string, error: string|null}
     */
    public function completePrompt(
        array $route,
        string $prompt,
        int $maxTokens = 1500,
        float $temperature = 0.7,
        ?array $image = null
    ): array {
        $provider = $route['provider'] ?? AiProviderType::GEMINI;
        $apiKey = trim((string) ($route['api_key'] ?? ''));
        $model = trim((string) ($route['model'] ?? '')) ?: $provider->defaultModel();
        $baseUrl = trim((string) ($route['base_url'] ?? ''));

        if ($apiKey === '') {
            return [
                'ok' => false,
                'text' => '',
                'tokens_used' => 0,
                'provider_mode' => 'fallback',
                'model_used' => $model,
                'error' => 'مفتاح API غير مضبوط.',
            ];
        }

        try {
            return match ($provider) {
                AiProviderType::GEMINI => $this->callGemini($apiKey, $model, $prompt, $maxTokens, $temperature, $image),
                AiProviderType::OPENAI => $this->callOpenAiCompatible(
                    $baseUrl !== '' ? $baseUrl : 'https://api.openai.com/v1',
                    $apiKey,
                    $model,
                    $prompt,
                    $maxTokens,
                    $temperature,
                    'openai',
                    $image
                ),
                AiProviderType::OPENAI_COMPATIBLE => $this->callOpenAiCompatible(
                    $baseUrl !== '' ? $baseUrl : 'https://openrouter.ai/api/v1',
                    $apiKey,
                    $model,
                    $prompt,
                    $maxTokens,
                    $temperature,
                    'openai_compatible',
                    $image
                ),
                AiProviderType::ANTHROPIC => $this->callAnthropic($apiKey, $model, $prompt, $maxTokens, $temperature, $image),
            };
        } catch (Throwable $e) {
            return [
                'ok' => false,
                'text' => '',
                'tokens_used' => 0,
                'provider_mode' => $provider->value,
                'model_used' => $model,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Live connection test for a school's configured AI provider & API key.
     *
     * @return array{ok: bool, message: string, model: string}
     */
    public function testConnection(AiProviderType $provider, string $apiKey, ?string $model = null, ?string $baseUrl = null): array
    {
        $resolvedModel = trim((string) $model) ?: $provider->defaultModel();
        $res = $this->completePrompt([
            'provider' => $provider,
            'api_key' => $apiKey,
            'model' => $resolvedModel,
            'base_url' => $baseUrl,
        ], 'أجب بكلمة واحدة فقط: متصل', 20, 0.0);

        if ($res['ok'] && $res['text'] !== '') {
            return [
                'ok' => true,
                'message' => "تم الاتصال بنجاح بمزوّد {$provider->label()} ({$resolvedModel}).",
                'model' => $resolvedModel,
            ];
        }

        return [
            'ok' => false,
            'message' => $res['error'] ?: 'تعذّر الاتصال بالمزوّد. تحقق من صحة المفتاح واسم الموديل.',
            'model' => $resolvedModel,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildPlatformRoute(): array
    {
        return [
            'allowed' => true,
            'key_source' => 'platform',
            'provider' => AiProviderType::GEMINI,
            'api_key' => (string) config('services.gemini.api_key', ''),
            'model' => (string) config('services.gemini.model', 'gemini-2.5-flash'),
            'base_url' => null,
            'error_code' => null,
            'error_message' => null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildSchoolRoute(SchoolAiSetting $setting): array
    {
        $provider = $setting->provider instanceof AiProviderType
            ? $setting->provider
            : (AiProviderType::tryFrom((string) $setting->provider) ?? AiProviderType::GEMINI);

        return [
            'allowed' => true,
            'key_source' => 'school',
            'provider' => $provider,
            'api_key' => (string) $setting->api_key,
            'model' => $setting->resolvedModel(),
            'base_url' => $setting->base_url,
            'error_code' => null,
            'error_message' => null,
        ];
    }

    private function callGemini(
        string $apiKey,
        string $model,
        string $prompt,
        int $maxTokens,
        float $temperature,
        ?array $image = null
    ): array {
        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";
        $parts = [['text' => $prompt]];
        if ($image && ! empty($image['base64'])) {
            $parts[] = [
                'inlineData' => [
                    'mimeType' => $image['mime_type'] ?? 'image/jpeg',
                    'data' => $image['base64'],
                ],
            ];
        }

        $response = Http::timeout(60)->post($endpoint, [
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => $parts,
                ],
            ],
            'generationConfig' => [
                'temperature' => $temperature,
                'maxOutputTokens' => $maxTokens,
            ],
        ]);

        if (! $response->successful()) {
            $errMsg = $response->json('error.message') ?: ('HTTP ' . $response->status());
            throw new RuntimeException("Gemini API: {$errMsg}");
        }

        $text = trim((string) ($response->json('candidates.0.content.parts.0.text') ?? ''));
        $tokens = (int) ($response->json('usageMetadata.totalTokenCount') ?? 0);

        return [
            'ok' => $text !== '',
            'text' => $text,
            'tokens_used' => $tokens,
            'provider_mode' => 'gemini',
            'model_used' => $model,
            'error' => $text === '' ? 'لم يرجع النموذج أي نص.' : null,
        ];
    }

    private function callOpenAiCompatible(
        string $baseUrl,
        string $apiKey,
        string $model,
        string $prompt,
        int $maxTokens,
        float $temperature,
        string $providerMode,
        ?array $image = null
    ): array {
        $endpoint = rtrim($baseUrl, '/') . '/chat/completions';
        SafeUrlValidator::assertSafe($endpoint);

        $content = $prompt;
        if ($image && ! empty($image['base64'])) {
            $mime = $image['mime_type'] ?? 'image/jpeg';
            $content = [
                ['type' => 'text', 'text' => $prompt],
                [
                    'type' => 'image_url',
                    'image_url' => [
                        'url' => "data:{$mime};base64,{$image['base64']}",
                    ],
                ],
            ];
        }

        $response = Http::timeout(60)
            ->withoutRedirecting()
            ->withToken($apiKey)
            ->acceptJson()
            ->post($endpoint, [
                'model' => $model,
                'messages' => [
                    ['role' => 'user', 'content' => $content],
                ],
                'max_tokens' => $maxTokens,
                'temperature' => $temperature,
            ]);

        if (! $response->successful()) {
            $errMsg = $response->json('error.message') ?: ('HTTP ' . $response->status());
            throw new RuntimeException("API Error: {$errMsg}");
        }

        $text = trim((string) ($response->json('choices.0.message.content') ?? ''));
        $tokens = (int) ($response->json('usage.total_tokens') ?? 0);

        return [
            'ok' => $text !== '',
            'text' => $text,
            'tokens_used' => $tokens,
            'provider_mode' => $providerMode,
            'model_used' => $model,
            'error' => $text === '' ? 'لم يرجع النموذج أي نص.' : null,
        ];
    }

    private function callAnthropic(
        string $apiKey,
        string $model,
        string $prompt,
        int $maxTokens,
        float $temperature,
        ?array $image = null
    ): array {
        $content = $prompt;
        if ($image && ! empty($image['base64'])) {
            $content = [
                [
                    'type' => 'image',
                    'source' => [
                        'type' => 'base64',
                        'media_type' => $image['mime_type'] ?? 'image/jpeg',
                        'data' => $image['base64'],
                    ],
                ],
                ['type' => 'text', 'text' => $prompt],
            ];
        }

        $response = Http::timeout(60)
            ->withHeaders([
                'x-api-key' => $apiKey,
                'anthropic-version' => '2023-06-01',
            ])
            ->acceptJson()
            ->post('https://api.anthropic.com/v1/messages', [
                'model' => $model,
                'max_tokens' => $maxTokens,
                'temperature' => $temperature,
                'messages' => [
                    ['role' => 'user', 'content' => $content],
                ],
            ]);

        if (! $response->successful()) {
            $errMsg = $response->json('error.message') ?: ('HTTP ' . $response->status());
            throw new RuntimeException("Anthropic API: {$errMsg}");
        }

        $text = trim((string) ($response->json('content.0.text') ?? ''));
        $inputTokens = (int) ($response->json('usage.input_tokens') ?? 0);
        $outputTokens = (int) ($response->json('usage.output_tokens') ?? 0);

        return [
            'ok' => $text !== '',
            'text' => $text,
            'tokens_used' => $inputTokens + $outputTokens,
            'provider_mode' => 'anthropic',
            'model_used' => $model,
            'error' => $text === '' ? 'لم يرجع النموذج أي نص.' : null,
        ];
    }
}
