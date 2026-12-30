<?php

namespace App\Models;

use App\Enums\AwardCompetitionTrack;
use App\Enums\AwardSubmissionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AwardSubmission extends Model
{
    protected $fillable = [
        'school_id',
        'submitted_by',
        'academic_year',
        'track',
        'blind_code',
        'applicant_name',
        'title',
        'summary',
        'evidence_links',
        'status',
        'final_score',
        'discrepancy_delta',
        'approval_decision_code',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'track' => AwardCompetitionTrack::class,
            'status' => AwardSubmissionStatus::class,
            'evidence_links' => 'array',
            'final_score' => 'decimal:2',
            'discrepancy_delta' => 'decimal:2',
            'approved_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(AwardJudgeAssignment::class, 'submission_id');
    }

    public function evaluations(): HasMany
    {
        return $this->hasMany(AwardEvaluation::class, 'submission_id');
    }

    public function appeals(): HasMany
    {
        return $this->hasMany(AwardAppeal::class, 'submission_id');
    }
}
