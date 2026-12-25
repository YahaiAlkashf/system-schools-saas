<?php

namespace App\Models;

use App\Enums\AiProviderType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolAiSetting extends Model
{
    protected $fillable = [
        'school_id',
        'provider',
        'api_key',
        'model',
        'base_url',
        'is_enabled',
        'use_when_quota_exceeded',
        'last_tested_at',
        'last_test_status',
        'last_test_message',
    ];

    protected $hidden = [
        'api_key',
    ];

    protected function casts(): array
    {
        return [
            'provider' => AiProviderType::class,
            'api_key' => 'encrypted',
            'is_enabled' => 'boolean',
            'use_when_quota_exceeded' => 'boolean',
            'last_tested_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function hasApiKey(): bool
    {
        return is_string($this->api_key) && trim($this->api_key) !== '';
    }

    public function isUsable(): bool
    {
        if (! $this->is_enabled || ! $this->hasApiKey()) {
            return false;
        }

        $provider = $this->provider instanceof AiProviderType
            ? $this->provider
            : AiProviderType::tryFrom((string) $this->provider);

        if (! $provider) {
            return false;
        }

        if ($provider->requiresBaseUrl() && trim((string) $this->base_url) === '') {
            return false;
        }

        return true;
    }

    public function maskedApiKey(): ?string
    {
        if (! $this->hasApiKey()) {
            return null;
        }

        $key = trim((string) $this->api_key);
        $len = strlen($key);
        if ($len <= 6) {
            return str_repeat('•', $len);
        }

        return substr($key, 0, 3) . str_repeat('•', min(12, $len - 7)) . substr($key, -4);
    }

    public function resolvedModel(): string
    {
        $provider = $this->provider instanceof AiProviderType
            ? $this->provider
            : (AiProviderType::tryFrom((string) $this->provider) ?? AiProviderType::GEMINI);

        $custom = trim((string) $this->model);

        return $custom !== '' ? $custom : $provider->defaultModel();
    }
}
