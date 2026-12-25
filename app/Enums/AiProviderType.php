<?php

namespace App\Enums;

enum AiProviderType: string
{
    case GEMINI = 'gemini';
    case OPENAI = 'openai';
    case ANTHROPIC = 'anthropic';
    case OPENAI_COMPATIBLE = 'openai_compatible';

    public function label(): string
    {
        return match ($this) {
            self::GEMINI => 'Google Gemini',
            self::OPENAI => 'OpenAI (ChatGPT)',
            self::ANTHROPIC => 'Anthropic (Claude)',
            self::OPENAI_COMPATIBLE => 'مزوّد متوافق مع OpenAI (OpenRouter / DeepSeek / Groq)',
        };
    }

    public function defaultModel(): string
    {
        return match ($this) {
            self::GEMINI => 'gemini-2.5-flash',
            self::OPENAI => 'gpt-4o-mini',
            self::ANTHROPIC => 'claude-3-5-haiku-latest',
            self::OPENAI_COMPATIBLE => 'deepseek-chat',
        };
    }

    /**
     * @return array<int, string>
     */
    public function suggestedModels(): array
    {
        return match ($this) {
            self::GEMINI => ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
            self::OPENAI => ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
            self::ANTHROPIC => ['claude-3-5-haiku-latest', 'claude-3-5-sonnet-latest'],
            self::OPENAI_COMPATIBLE => ['deepseek-chat', 'llama-3.3-70b-versatile', 'openai/gpt-4o-mini'],
        };
    }

    public function defaultBaseUrl(): string
    {
        return match ($this) {
            self::OPENAI => 'https://api.openai.com/v1',
            self::OPENAI_COMPATIBLE => 'https://openrouter.ai/api/v1',
            default => '',
        };
    }

    public function requiresBaseUrl(): bool
    {
        return $this === self::OPENAI_COMPATIBLE;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
            'default_model' => $case->defaultModel(),
            'suggested_models' => $case->suggestedModels(),
            'default_base_url' => $case->defaultBaseUrl(),
            'requires_base_url' => $case->requiresBaseUrl(),
        ], self::cases());
    }
}
