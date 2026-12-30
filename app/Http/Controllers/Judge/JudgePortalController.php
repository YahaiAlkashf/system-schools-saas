<?php

namespace App\Http\Controllers\Judge;

use App\Http\Controllers\Controller;
use App\Http\Requests\Awards\SubmitJudgeEvaluationRequest;
use App\Models\AwardJudgeAssignment;
use App\Models\AwardSubmission;
use App\Services\BlindJudgingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JudgePortalController extends Controller
{
    public function index(Request $request): Response
    {
        $judge = $request->user();

        $assignments = AwardJudgeAssignment::query()
            ->with(['submission.evaluations' => fn ($q) => $q->where('judge_user_id', $judge->id)])
            ->where('judge_user_id', $judge->id)
            ->latest('id')
            ->get()
            ->filter(fn (AwardJudgeAssignment $a) => $a->submission && ($judge->school_id === null || (int) $a->submission->school_id !== (int) $judge->school_id))
            ->map(function (AwardJudgeAssignment $a) {
                $s = $a->submission;
                $myEval = $s->evaluations->first();

                // Strictly blind payload: NO school_id, NO school_name, NO applicant_name!
                return [
                    'assignment_id' => $a->id,
                    'submission_id' => $s->id,
                    'blind_code' => $s->blind_code,
                    'track_label' => $s->track->label(),
                    'title' => $s->title,
                    'summary' => $s->summary,
                    'evidence_links' => $s->evidence_links ?? [],
                    'is_completed' => (bool) $a->is_completed,
                    'my_score' => $myEval?->total_score,
                    'my_criteria' => $myEval?->criteria_scores,
                    'my_strengths' => $myEval?->strengths ?? '',
                    'my_recommendations' => $myEval?->recommendations ?? '',
                ];
            })
            ->values()
            ->all();

        return Inertia::render('Judge/Dashboard', [
            'judgeName' => $judge->name,
            'assignments' => $assignments,
        ]);
    }

    public function evaluate(
        SubmitJudgeEvaluationRequest $request,
        AwardSubmission $submission,
        BlindJudgingService $service
    ): JsonResponse {
        $judge = $request->user();

        $assigned = AwardJudgeAssignment::where('submission_id', $submission->id)
            ->where('judge_user_id', $judge->id)
            ->exists();

        if (! $assigned) {
            abort(403, 'هذه المشاركة غير مسندة إليك للتحكيم.');
        }

        $v = $request->validated();
        $evaluation = $service->recordEvaluation(
            $submission,
            $judge,
            $v['criteria_scores'],
            $v['strengths'] ?? null,
            $v['recommendations'] ?? null
        );

        return response()->json([
            'message' => 'تم اعتماد تقييم استمارة التحكيم السري (MID-J05) بنجاح.',
            'evaluation' => [
                'id' => $evaluation->id,
                'form_code' => $evaluation->form_code,
                'total_score' => $evaluation->total_score,
            ],
        ]);
    }
}
