<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/Students');
        }

        $schoolId = $request->user()->school_id;

        $query = Student::query()->where('school_id', $schoolId);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%")
                    ->orWhere('classroom', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%");
            });
        }

        $total = Student::where('school_id', $schoolId)->count();

        $items = $query->latest()->get()->map(fn (Student $s) => [
            'id' => $s->id,
            'initial' => mb_substr($s->name, 0, 1, 'UTF-8') ?: 'ط',
            'name' => $s->name,
            'academic_year' => $s->academic_year,
            'classroom' => $s->classroom,
            'parent_phone' => $s->parent_phone,
        ]);

        return response()->json([
            'items' => $items,
            'total' => $total,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:50'],
            'classroom' => ['required', 'string', 'max:100'],
            'parent_phone' => ['required', 'string', 'max:25'],
        ], [
            'name.required' => 'اسم الطالب مطلوب.',
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'classroom.required' => 'الفصل الدراسي مطلوب.',
            'parent_phone.required' => 'رقم جوال ولي الأمر مطلوب.',
        ]);

        $student = Student::create([
            'school_id' => $schoolId,
            'name' => $validated['name'],
            'academic_year' => $validated['academic_year'],
            'classroom' => $validated['classroom'],
            'parent_phone' => $validated['parent_phone'],
        ]);

        return response()->json([
            'message' => 'تم تسجيل بيانات الطالب بنجاح.',
            'item' => $student,
        ], 201);
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        if ($student->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتعديل بيانات هذا الطالب.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:50'],
            'classroom' => ['required', 'string', 'max:100'],
            'parent_phone' => ['required', 'string', 'max:25'],
        ], [
            'name.required' => 'اسم الطالب مطلوب.',
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'classroom.required' => 'الفصل الدراسي مطلوب.',
            'parent_phone.required' => 'رقم جوال ولي الأمر مطلوب.',
        ]);

        $student->update($validated);

        return response()->json([
            'message' => 'تم تحديث بيانات الطالب بنجاح.',
            'item' => $student,
        ]);
    }

    public function destroy(Request $request, Student $student): JsonResponse
    {
        if ($student->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف بيانات هذا الطالب.');
        }

        $student->delete();

        return response()->json([
            'message' => 'تم حذف بيانات الطالب بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $students = Student::where('school_id', $request->user()->school_id)
            ->latest()
            ->get();

        return response()->stream(function () use ($students) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['اسم الطالب', 'العام الدراسي', 'الفصل الدراسي', 'جوال ولي الأمر', 'تاريخ التسجيل']);
            foreach ($students as $s) {
                fputcsv($handle, [$s->name, $s->academic_year, $s->classroom, $s->parent_phone, $s->created_at?->format('Y-m-d') ?? '']);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="students_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
