<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreWaitingAssignmentRequest;
use App\Models\WaitingAssignment;
use App\Services\WaitingAssignmentService;
use App\Services\WaitingSuggestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WaitingAssignmentController extends Controller
{
    public function __construct(
        private readonly WaitingSuggestionService $suggestionService,
        private readonly WaitingAssignmentService $assignmentService,
    ) {
    }

    /**
     * Suggest available (free) substitute teachers for an absent teacher's classes on a given date.
     */
    public function suggestions(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'absent_teacher_id' => ['required', 'integer'],
            'waiting_date' => ['required', 'date'],
        ]);

        return response()->json($this->suggestionService->suggest(
            $request->user()->school_id,
            (int) $validated['absent_teacher_id'],
            $validated['waiting_date'],
        ));
    }

    public function store(StoreWaitingAssignmentRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        // Prevent assigning a teacher who already has a regular class at that slot
        $waiting = $this->assignmentService->assign($schoolId, $request->user()->id, $v);

        if (! $waiting) {
            return response()->json([
                'message' => 'المعلم البديل لديه حصة أساسية في نفس الوقت ولا يمكن إسناد الانتظار له.',
            ], 422);
        }

        return response()->json([
            'message' => 'تم إسناد حصة الانتظار بنجاح.',
            'data' => TimetableController::buildPayload($schoolId, $v['waiting_date']),
        ], 201);
    }

    public function destroy(Request $request, WaitingAssignment $waiting): JsonResponse
    {
        if ($waiting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا التكليف.');
        }

        $dateStr = $this->assignmentService->cancel($waiting);

        return response()->json([
            'message' => 'تم إلغاء حصة الانتظار.',
            'data' => TimetableController::buildPayload($request->user()->school_id, $dateStr),
        ]);
    }
}
