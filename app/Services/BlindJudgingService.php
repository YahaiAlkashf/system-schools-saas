<?php

namespace App\Services;

use App\Enums\AwardSubmissionStatus;
use App\Models\AwardEvaluation;
use App\Models\AwardJudgeAssignment;
use App\Models\AwardSubmission;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BlindJudgingService
{
    public const DISCREPANCY_THRESHOLD = 15.0;

    public function generateBlindCode(): string
    {
        do {
            $code = 'BLIND-1448-' . strtoupper(Str::random(6));
        } while (AwardSubmission::where('blind_code', $code)->exists());

        return $code;
    }

    /**
     * Assign a judge to a submission while strictly blocking conflict of interest (same school).
     */
    public function assignJudge(AwardSubmission $submission, User $judge, ?int $assignedBy = null): AwardJudgeAssignment
    {
        if (! $judge->isJudge()) {
            throw ValidationException::withMessages([
                'judge_user_id' => 'المستخدم المختار لا يملك صلاحية محكم سري.',
            ]);
        }

        if ($judge->school_id !== null && (int) $judge->school_id === (int) $submission->school_id) {
            throw ValidationException::withMessages([
                'judge_user_id' => 'حجب تلقائي (تضارب مصالح): لا يمكن إسناد تحكيم مشاركة إلى محكم ينتمي لنفس المدرسة.',
            ]);
        }

        $assignment = AwardJudgeAssignment::firstOrCreate(
            [
                'submission_id' => $submission->id,
                'judge_user_id' => $judge->id,
            ],
            [
                'assigned_by' => $assignedBy,
                'is_completed' => false,
            ]
        );

        if ($submission->status === AwardSubmissionStatus::SUBMITTED) {
            $submission->update(['status' => AwardSubmissionStatus::UNDER_BLIND_REVIEW]);
        }

        return $assignment;
    }

    /**
     * Record a blind evaluation (Form MID-J05), compute average score, and enforce the 15-point discrepancy rule.
     *
     * @param  array<string, numeric>  $criteriaScores
     */
    public function recordEvaluation(
        AwardSubmission $submission,
        User $judge,
        array $criteriaScores,
        ?string $strengths = null,
        ?string $recommendations = null
    ): AwardEvaluation {
        if ($judge->school_id !== null && (int) $judge->school_id === (int) $submission->school_id) {
            abort(403, 'حجب تلقائي لتضارب المصالح: لا يحق للمحكم تقييم مشاركة من مدرسته.');
        }

        $totalScore = round(min(100, max(0, (float) array_sum($criteriaScores))), 2);

        $evaluation = AwardEvaluation::updateOrCreate(
            [
                'submission_id' => $submission->id,
                'judge_user_id' => $judge->id,
            ],
            [
                'form_code' => 'MID-J05',
                'criteria_scores' => $criteriaScores,
                'total_score' => $totalScore,
                'strengths' => $strengths,
                'recommendations' => $recommendations,
            ]
        );

        AwardJudgeAssignment::where('submission_id', $submission->id)
            ->where('judge_user_id', $judge->id)
            ->update(['is_completed' => true]);

        // Recalculate final score & 15-point discrepancy rule
        $allScores = AwardEvaluation::where('submission_id', $submission->id)
            ->pluck('total_score')
            ->map(fn ($v) => (float) $v)
            ->values();

        $avg = $allScores->count() > 0 ? round($allScores->avg(), 2) : null;
        $delta = $allScores->count() >= 2
            ? round($allScores->max() - $allScores->min(), 2)
            : 0.0;

        $nextStatus = $delta >= self::DISCREPANCY_THRESHOLD
            ? AwardSubmissionStatus::DISCREPANCY_FLAGGED
            : AwardSubmissionStatus::UNDER_BLIND_REVIEW;

        $submission->update([
            'final_score' => $avg,
            'discrepancy_delta' => $delta,
            'status' => $nextStatus,
        ]);

        return $evaluation;
    }

    /**
     * Issue official approval decision (MID-AWD-XXX) for a submission.
     */
    public function approveSubmission(AwardSubmission $submission): AwardSubmission
    {
        $seq = AwardSubmission::whereNotNull('approval_decision_code')->count() + 1;
        $decisionCode = 'MID-AWD-' . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);

        $submission->update([
            'status' => AwardSubmissionStatus::APPROVED,
            'approval_decision_code' => $decisionCode,
            'approved_at' => now(),
        ]);

        return $submission->fresh();
    }
}
