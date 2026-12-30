<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AwardEvaluation extends Model
{
    protected $fillable = [
        'submission_id',
        'judge_user_id',
        'form_code',
        'criteria_scores',
        'total_score',
        'strengths',
        'recommendations',
    ];

    protected function casts(): array
    {
        return [
            'criteria_scores' => 'array',
            'total_score' => 'decimal:2',
        ];
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(AwardSubmission::class, 'submission_id');
    }

    public function judge(): BelongsTo
    {
        return $this->belongsTo(User::class, 'judge_user_id');
    }
}
