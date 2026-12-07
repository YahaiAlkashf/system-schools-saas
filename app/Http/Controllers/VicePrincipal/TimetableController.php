<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\TeacherAttendanceType;
use App\Http\Controllers\Controller;
use App\Http\Requests\VicePrincipal\StoreTeacherAbsenceRequest;
use App\Http\Requests\VicePrincipal\StoreWaitingAssignmentRequest;
use App\Models\TeacherAbsence;
use App\Models\WaitingAssignment;
use App\Services\TeacherAbsenceService;
use App\Services\TimetablePayloadService;
use App\Services\WaitingAssignmentService;
use App\Services\WaitingSuggestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function __construct(
        private readonly TimetablePayloadService $payload,
        private readonly WaitingSuggestionService $suggestionService,
        private readonly WaitingAssignmentService $assignmentService,
        private readonly TeacherAbsenceService $absences,
    ) {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $data = $this->buildData($school->id, $request->input('waiting_date'));

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('VicePrincipal/Timetable', [
            'initialData' => $data,
            'schoolName' => $school->name,
            'absenceTypes' => TeacherAttendanceType::options(),
            'baseUrl' => '/vice-principal/timetable',
        ]);
    }

    /**
     * Free substitute teachers for an absent teacher's classes on a given date.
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

    public function storeWaiting(StoreWaitingAssignmentRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        $waiting = $this->assignmentService->assign($schoolId, $request->user()->id, $v);

        if (! $waiting) {
            return response()->json([
                'message' => 'المعلم البديل لديه حصة أساسية في نفس الوقت ولا يمكن إسناد الانتظار له.',
            ], 422);
        }

        return response()->json([
            'message' => 'تم إسناد حصة الانتظار بنجاح.',
            'data' => $this->buildData($schoolId, $v['waiting_date']),
        ], 201);
    }

    public function destroyWaiting(Request $request, WaitingAssignment $waiting): JsonResponse
    {
        if ($waiting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بإلغاء هذا التكليف.');
        }

        $dateStr = $this->assignmentService->cancel($waiting);

        return response()->json([
            'message' => 'تم إلغاء حصة الانتظار.',
            'data' => $this->buildData($request->user()->school_id, $dateStr),
        ]);
    }

    public function storeAbsence(StoreTeacherAbsenceRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        $absence = $this->absences->record($schoolId, $request->user()->id, $v);

        $message = $absence->type === TeacherAttendanceType::ABSENCE
            ? 'تم تسجيل غياب المعلم بنجاح.'
            : 'تم تسجيل تأخر المعلم بنجاح.';

        return response()->json([
            'message' => $message,
            'data' => $this->buildData($schoolId, $v['absence_date']),
        ], 201);
    }

    public function destroyAbsence(Request $request, TeacherAbsence $absence): JsonResponse
    {
        if ($absence->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا السجل.');
        }

        $dateStr = $absence->absence_date->toDateString();
        $this->absences->cancel($absence);

        return response()->json([
            'message' => 'تم حذف سجل الغياب أو التأخر.',
            'data' => $this->buildData($request->user()->school_id, $dateStr),
        ]);
    }

    /**
     * The timetable payload shared with the principal plus the absence log of the same day.
     *
     * @return array<string, mixed>
     */
    private function buildData(int $schoolId, ?string $waitingDate = null): array
    {
        $data = $this->payload->build($schoolId, $waitingDate);

        return [
            ...$data,
            'absences' => $this->absences->listForDate($schoolId, $data['waiting_date']),
        ];
    }
}
