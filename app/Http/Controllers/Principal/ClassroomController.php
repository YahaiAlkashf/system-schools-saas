<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Models\SchoolClassroom;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClassroomController extends Controller
{
    public function syncFromStudents(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $rows = Student::query()
            ->select(['classroom', 'grade'])
            ->where('school_id', $schoolId)
            ->whereNotNull('classroom')
            ->where('classroom', '!=', '')
            ->get();

        $created = 0;
        $seen = [];

        foreach ($rows as $row) {
            $name = trim((string) $row->classroom);
            if ($name === '' || isset($seen[$name])) {
                continue;
            }
            $seen[$name] = true;

            $classroom = SchoolClassroom::firstOrCreate(
                ['school_id' => $schoolId, 'name' => $name],
                [
                    'grade' => $row->grade ?: null,
                    'periods_per_day' => 7,
                    'is_active' => true,
                ]
            );

            if ($classroom->wasRecentlyCreated) {
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم استيراد {$created} فصل جديد من سجل الطلاب بنجاح."
                : 'جميع فصول الطلاب موجودة مسبقاً في الجدول.',
            'data' => TimetableController::buildPayload($schoolId),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('school_classrooms', 'name')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'grade' => ['nullable', 'string', 'max:80'],
            'periods_per_day' => ['nullable', 'integer', 'between:4,8'],
        ], [
            'name.required' => 'يرجى كتابة اسم الفصل.',
            'name.unique' => 'هذا الفصل مسجّل مسبقاً في الجدول.',
        ]);

        SchoolClassroom::create([
            'school_id' => $schoolId,
            'name' => trim($validated['name']),
            'grade' => isset($validated['grade']) ? trim((string) $validated['grade']) : null,
            'periods_per_day' => $validated['periods_per_day'] ?? 7,
            'is_active' => true,
        ]);

        return response()->json([
            'message' => 'تمت إضافة الفصل بنجاح.',
            'data' => TimetableController::buildPayload($schoolId),
        ], 201);
    }

    public function destroy(Request $request, SchoolClassroom $classroom): JsonResponse
    {
        if ($classroom->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الفصل.');
        }

        $classroom->delete();

        return response()->json([
            'message' => 'تم حذف الفصل وحصصه بنجاح.',
            'data' => TimetableController::buildPayload($request->user()->school_id),
        ]);
    }
}
