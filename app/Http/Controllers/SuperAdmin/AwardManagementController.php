<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Awards\AssignJudgeRequest;
use App\Models\AwardSubmission;
use App\Models\User;
use App\Services\BlindJudgingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AwardManagementController extends Controller
{
    public function list(Request $request): JsonResponse
    {
        $submissions = AwardSubmission::query()
            ->with(['school:id,name', 'evaluations:id,submission_id,judge_user_id,total_score'])
            ->latest('id')
            ->get()
            ->map(fn (AwardSubmission $s) => [
                'id' => $s->id,
                'blind_code' => $s->blind_code,
                'school_name' => $s->school?->name ?? '',
                'track_label' => $s->track->label(),
                'title' => $s->title,
                'status' => $s->status->value,
                'status_label' => $s->status->label(),
                'final_score' => $s->final_score,
                'discrepancy_delta' => $s->discrepancy_delta,
                'approval_decision_code' => $s->approval_decision_code,
                'evaluations_count' => $s->evaluations->count(),
            ]);

        return response()->json(['submissions' => $submissions]);
    }

    public function assignJudge(
        AssignJudgeRequest $request,
        AwardSubmission $submission,
        BlindJudgingService $service
    ): JsonResponse {
        $judge = User::findOrFail((int) $request->validated()['judge_user_id']);
        $assignment = $service->assignJudge($submission, $judge, $request->user()->id);

        return response()->json([
            'message' => 'تم إسناد المشاركة للمحكم السري بنجاح.',
            'assignment_id' => $assignment->id,
        ], 201);
    }

    public function approve(AwardSubmission $submission, BlindJudgingService $service): JsonResponse
    {
        $approved = $service->approveSubmission($submission);

        return response()->json([
            'message' => "تم إصدار قرار اعتماد النتيجة النهائية ({$approved->approval_decision_code}).",
            'decision_code' => $approved->approval_decision_code,
            'status' => $approved->status->value,
        ]);
    }
}
