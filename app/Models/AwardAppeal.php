<?php

namespace App\Models;

use App\Enums\AwardAppealStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AwardAppeal extends Model
{
    protected $fillable = [
        'submission_id',
        'submitted_by',
        'form_code',
        'reason',
        'status',
        'decision_notes',
        'reviewed_by',
    ];

    protected function casts(): array
    {
        return [
            'status' => AwardAppealStatus::class,
        ];
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(AwardSubmission::class, 'submission_id');
    }
}
