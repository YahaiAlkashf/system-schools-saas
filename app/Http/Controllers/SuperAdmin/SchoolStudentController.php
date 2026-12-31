<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\StoreStudentRequest;
use App\Http\Requests\SuperAdmin\UpdateStudentRequest;
use App\Models\School;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolStudentController extends Controller
{
    /**
     * List students belonging to a school (JSON for Axios).
     */
    public function index(Request $request, School $school): JsonResponse
    {
        $query = $school->students();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%")
                    ->orWhere('classroom', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%");
            });
        }

        $perPage = (int) $request->input('per_page', 10);
        $paginator = $query->latest()->paginate($perPage)->withQueryString();

        $formattedStudents = collect($paginator->items())->map(function (Student $student) {
            return [
                'id' => $student->id,
                'school_id' => $student->school_id,
                'name' => $student->name,
                'initial' => mb_substr($student->name, 0, 1, 'UTF-8') ?: 'ط',
                'academic_year' => $student->academic_year,
                'classroom' => $student->classroom,
                'parent_phone' => $student->parent_phone,
                'created_at' => $student->created_at ? $student->created_at->translatedFormat('d F Y') : '—',
            ];
        });

        return response()->json([
            'students' => [
                'data' => $formattedStudents,
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'studentsCount' => $school->students()->count(),
        ]);
    }

    /**
     * Store a new student record (data only, no user account or password).
     */
    public function store(StoreStudentRequest $request, School $school): JsonResponse|RedirectResponse
    {
        $validated = $request->validated();

        $student = $school->students()->create([
            'name' => $validated['name'],
            'academic_year' => $validated['academic_year'],
            'classroom' => $validated['classroom'],
            'parent_phone' => $validated['parent_phone'],
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم إضافة الطالب بنجاح.',
                'student' => $student,
            ], 201);
        }

        return redirect()->back()->with('success', 'تم إضافة الطالب بنجاح.');
    }

    /**
     * Update an existing student record.
     */
    public function update(UpdateStudentRequest $request, Student $student): JsonResponse|RedirectResponse
    {
        $student->update($request->validated());

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم تحديث بيانات الطالب بنجاح.',
                'student' => $student,
            ]);
        }

        return redirect()->back()->with('success', 'تم تحديث بيانات الطالب بنجاح.');
    }

    /**
     * Delete a student record.
     */
    public function destroy(Request $request, Student $student): JsonResponse|RedirectResponse
    {
        $student->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم حذف الطالب بنجاح.',
            ]);
        }

        return redirect()->back()->with('success', 'تم حذف الطالب بنجاح.');
    }

    /**
     * Export school students to Excel / CSV format with UTF-8 BOM.
     */
    public function export(School $school): StreamedResponse
    {
        $students = $school->students()->latest()->get();
        $filename = 'school_' . $school->id . '_students_' . date('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($students, $school) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['المدرسة', 'اسم الطالب', 'العام الدراسي', 'الفصل الدراسي', 'جوال ولي الأمر', 'تاريخ التسجيل']);

            foreach ($students as $student) {
                fputcsv($handle, [
                    $school->name,
                    $student->name,
                    $student->academic_year,
                    $student->classroom,
                    $student->parent_phone,
                    $student->created_at ? $student->created_at->format('Y-m-d') : '',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }
}
