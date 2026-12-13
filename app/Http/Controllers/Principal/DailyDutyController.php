<?php

namespace App\Http\Controllers\Principal;

use App\Enums\DutySlotType;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveDailyDutyRequest;
use App\Models\DailyDutySchedule;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DailyDutyController extends Controller
{
    public function store(SaveDailyDutyRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        $exists = DailyDutySchedule::where('school_id', $schoolId)
            ->where('day_of_week', (int) $v['day_of_week'])
            ->where('slot_type', $v['slot_type'])
            ->where('teacher_user_id', (int) $v['teacher_user_id'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'هذا المعلم مسجّل بالفعل في نفس اليوم ونفس فترة المناوبة.',
            ], 422);
        }

        $slot = DutySlotType::from($v['slot_type']);

        DailyDutySchedule::create([
            'school_id' => $schoolId,
            'day_of_week' => (int) $v['day_of_week'],
            'slot_type' => $slot,
            'teacher_user_id' => (int) $v['teacher_user_id'],
            'location' => trim((string) ($v['location'] ?? '')) ?: $slot->defaultLocation(),
            'notes' => $v['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تمت إضافة المعلم إلى جدول المناوبة بنجاح.',
            'data' => TimetableController::buildPayload($schoolId),
        ], 201);
    }

    public function autoDistribute(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $teachers = User::where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->orderBy('name')
            ->get(['id', 'name']);

        if ($teachers->isEmpty()) {
            return response()->json([
                'message' => 'لا يوجد معلمون مسجلون في المدرسة للتوزيع التلقائي.',
            ], 422);
        }

        $createdCount = 0;

        DB::transaction(function () use ($schoolId, $request, $teachers, &$createdCount) {
            DailyDutySchedule::where('school_id', $schoolId)->delete();

            $slots = DutySlotType::cases();
            $teacherList = $teachers->values();
            $teacherCount = $teacherList->count();
            $cursor = 0;

            for ($day = 0; $day <= 4; $day++) {
                foreach ($slots as $slot) {
                    $teacher = $teacherList[$cursor % $teacherCount];
                    $cursor++;

                    DailyDutySchedule::create([
                        'school_id' => $schoolId,
                        'day_of_week' => $day,
                        'slot_type' => $slot,
                        'teacher_user_id' => $teacher->id,
                        'location' => $slot->defaultLocation(),
                        'created_by' => $request->user()->id,
                    ]);
                    $createdCount++;
                }
            }
        });

        return response()->json([
            'message' => "تم التوزيع العادل لجدول المناوبة الأسبوعي بنجاح ({$createdCount} مناوبة موزعة بالتساوي).",
            'data' => TimetableController::buildPayload($schoolId),
        ]);
    }

    public function destroy(Request $request, DailyDutySchedule $duty): JsonResponse
    {
        if ($duty->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه المناوبة.');
        }

        $duty->delete();

        return response()->json([
            'message' => 'تم حذف المناوبة بنجاح.',
            'data' => TimetableController::buildPayload($request->user()->school_id),
        ]);
    }
}
