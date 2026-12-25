<?php

namespace App\Models;

use App\Enums\AiToolType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolAiGeneration extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'user_id',
        'tool_type',
        'title',
        'prompt_summary',
        'output_text',
        'tokens_used',
        'usage_month',
        'provider_mode',
        'key_source',
        'model_used',
    ];

    protected $casts = [
        'tool_type' => AiToolType::class,
        'tokens_used' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
