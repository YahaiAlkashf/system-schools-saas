<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveTimetableEntryRequest;
use App\Models\TimetableEntry;
use App\Services\TimetablePayloadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $data = self::buildPayload($school->id, $request->input('waiting_date'));

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('Principal/Timetable', [
            'initialData' => $data,
            'schoolName' => $school->name,
        ]);
    }

    public function saveEntry(SaveTimetableEntryRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        // Check for teacher conflict in another classroom at the same day & period
        if (! empty($v['teacher_user_id'])) {
            $conflict = TimetableEntry::query()
                ->with(['classroom:id,name', 'teacher:id,name'])
                ->where('school_id', $schoolId)
                ->where('teacher_user_id', $v['teacher_user_id'])
                ->where('day_of_week', $v['day_of_week'])
                ->where('period_number', $v['period_number'])
                ->where('classroom_id', '!=', $v['classroom_id'])
                ->first();

            if ($conflict) {
                return response()->json([
                    'message' => "تعارض في الجدول: المعلم ({$conflict->teacher?->name}) لديه حصة في فصل ({$conflict->classroom?->name}) في نفس اليوم ونفس الحصة.",
                ], 422);
            }
        }

        TimetableEntry::updateOrCreate(
            [
                'school_id' => $schoolId,
                'classroom_id' => $v['classroom_id'],
                'day_of_week' => $v['day_of_week'],
                'period_number' => $v['period_number'],
            ],
            [
                'teacher_user_id' => $v['teacher_user_id'] ?? null,
                'subject' => trim($v['subject']),
                'room' => isset($v['room']) ? trim((string) $v['room']) : null,
            ]
        );

        return response()->json([
            'message' => 'تم حفظ الحصة في الجدول بنجاح.',
            'data' => self::buildPayload($schoolId),
        ]);
    }

    public function deleteEntry(Request $request, TimetableEntry $entry): JsonResponse
    {
        if ($entry->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتعديل هذا الجدول.');
        }

        $entry->delete();

        return response()->json([
            'message' => 'تم تفريغ الحصة بنجاح.',
            'data' => self::buildPayload($request->user()->school_id),
        ]);
    }

    /**
     * Build complete payload for classrooms, teachers with quota stats, entries, and waiting records.
     * Kept as a thin wrapper so existing callers keep working; the logic lives in TimetablePayloadService.
     *
     * @return array<string, mixed>
     */
    public static function buildPayload(int $schoolId, ?string $waitingDate = null): array
    {
        return app(TimetablePayloadService::class)->build($schoolId, $waitingDate);
    }
}
