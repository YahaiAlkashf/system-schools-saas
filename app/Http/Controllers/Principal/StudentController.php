<?php

namespace App\Http\Controllers\Principal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\ImportStudentsRequest;
use App\Models\Student;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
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
                    ->orWhere('national_id', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%")
                    ->orWhere('grade', 'like', "%{$search}%")
                    ->orWhere('classroom', 'like', "%{$search}%")
                    ->orWhere('guardian_name', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%");
            });
        }

        $total = Student::where('school_id', $schoolId)->count();

        $items = $query->latest()->get()->map(fn (Student $s) => [
            'id' => $s->id,
            'initial' => mb_substr($s->name, 0, 1, 'UTF-8') ?: 'ط',
            'name' => $s->name,
            'national_id' => $s->national_id ?? '',
            'birth_date' => $s->birth_date?->format('Y-m-d') ?? '',
            'nationality' => $s->nationality ?? 'سعودي',
            'academic_year' => $s->academic_year,
            'grade' => $s->grade ?? '',
            'classroom' => $s->classroom,
            'parent_phone' => $s->parent_phone,
            'guardian_name' => $s->guardian_name ?? '',
            'guardian_relation' => $s->guardian_relation ?? 'الأب',
            'emergency_phone' => $s->emergency_phone ?? '',
            'health_status' => $s->health_status ?? 'سليم',
            'chronic_diseases' => $s->chronic_diseases ?? '',
            'transport_type' => $s->transport_type ?? '',
            'address' => $s->address ?? '',
            'has_account' => $s->user_id !== null,
        ]);

        return response()->json([
            'items' => $items,
            'total' => $total,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $validated = $this->validateStudent($request);

        $student = Student::create([
            'school_id' => $schoolId,
            ...$validated,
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

        $validated = $this->validateStudent($request);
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

    /**
     * Create or update a portal login account (UserRole::STUDENT) for a student using their National ID.
     */
    public function provisionAccount(Request $request, Student $student): JsonResponse
    {
        if ($student->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتفعيل حساب هذا الطالب.');
        }

        $validated = $request->validate([
            'national_id' => ['nullable', 'string', 'max:20'],
            'password' => ['nullable', 'string', 'min:6', 'max:64'],
        ]);

        $nationalId = trim((string) ($validated['national_id'] ?? $student->national_id ?? ''));
        if ($nationalId === '') {
            return response()->json([
                'message' => 'يرجى إدخال رقم هوية الطالب أولاً لتفعيل حساب الدخول.',
            ], 422);
        }

        $conflict = User::where('national_id', $nationalId)
            ->when($student->user_id, fn ($q) => $q->where('id', '!=', $student->user_id))
            ->exists();
        if ($conflict) {
            return response()->json([
                'message' => 'رقم الهوية مسجل مسبقاً لحساب مستخدم آخر.',
            ], 422);
        }

        $plainPassword = $validated['password'] ?? $nationalId;

        $user = DB::transaction(function () use ($student, $nationalId, $plainPassword) {
            if ($student->user_id && ($existing = User::find($student->user_id))) {
                $existing->update([
                    'name' => $student->name,
                    'national_id' => $nationalId,
                    'password' => Hash::make($plainPassword),
                    'role' => UserRole::STUDENT,
                ]);
                $student->update(['national_id' => $nationalId]);

                return $existing;
            }

            $email = "student.{$nationalId}.s{$student->school_id}@midrak.local";
            if (User::where('email', $email)->exists()) {
                $email = "student.{$student->id}.s{$student->school_id}@midrak.local";
            }

            $user = User::create([
                'school_id' => $student->school_id,
                'name' => $student->name,
                'email' => $email,
                'national_id' => $nationalId,
                'phone' => $student->parent_phone,
                'password' => Hash::make($plainPassword),
                'role' => UserRole::STUDENT,
            ]);

            $student->update([
                'user_id' => $user->id,
                'national_id' => $nationalId,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم تفعيل حساب دخول الطالب بنجاح باستخدام رقم الهوية.',
            'credentials' => [
                'national_id' => $user->national_id,
                'email' => $user->email,
                'default_password' => $plainPassword,
            ],
        ], 201);
    }

    public function import(ImportStudentsRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $validated = $request->validated();
        $defaultYear = trim($validated['default_academic_year']);
        $duplicateMode = $validated['duplicate_mode'];

        $created = 0;
        $updated = 0;
        $skipped = 0;
        $skippedReasons = [];

        DB::transaction(function () use (
            $validated,
            $schoolId,
            $defaultYear,
            $duplicateMode,
            &$created,
            &$updated,
            &$skipped,
            &$skippedReasons
        ) {
            foreach ($validated['rows'] as $idx => $raw) {
                $rowNum = $idx + 1;
                $name = $this->cleanText($raw['name'] ?? null);

                if ($name === '') {
                    $skipped++;
                    if (count($skippedReasons) < 10) {
                        $skippedReasons[] = "صف #{$rowNum}: اسم الطالب فارغ.";
                    }
                    continue;
                }

                $nationalId = $this->normalizeDigits($raw['national_id'] ?? null);
                $grade = $this->cleanText($raw['grade'] ?? null);
                $classroom = $this->cleanText($raw['classroom'] ?? null);
                if ($classroom === '' && $grade !== '') {
                    $classroom = $grade;
                } elseif ($classroom === '') {
                    $classroom = 'غير محدد';
                }

                $academicYear = $this->cleanText($raw['academic_year'] ?? null) ?: $defaultYear;
                $parentPhone = $this->normalizeSaudiPhone($raw['parent_phone'] ?? null) ?: '—';
                $emergencyPhone = $this->normalizeSaudiPhone($raw['emergency_phone'] ?? null);
                $birthDate = $this->parseSafeDate($raw['birth_date'] ?? null);

                $attributes = [
                    'name' => $name,
                    'national_id' => $nationalId ?: null,
                    'birth_date' => $birthDate,
                    'nationality' => $this->cleanText($raw['nationality'] ?? null) ?: 'سعودي',
                    'academic_year' => $academicYear,
                    'grade' => $grade ?: null,
                    'classroom' => $classroom,
                    'guardian_name' => $this->cleanText($raw['guardian_name'] ?? null) ?: null,
                    'guardian_relation' => $this->cleanText($raw['guardian_relation'] ?? null) ?: 'الأب',
                    'parent_phone' => $parentPhone,
                    'emergency_phone' => $emergencyPhone ?: null,
                    'health_status' => $this->cleanText($raw['health_status'] ?? null) ?: 'سليم',
                    'chronic_diseases' => $this->cleanText($raw['chronic_diseases'] ?? null) ?: null,
                    'transport_type' => $this->cleanText($raw['transport_type'] ?? null) ?: null,
                    'address' => $this->cleanText($raw['address'] ?? null) ?: null,
                ];

                $existing = null;
                if ($nationalId !== '') {
                    $existing = Student::where('school_id', $schoolId)
                        ->where('national_id', $nationalId)
                        ->first();
                }

                if (! $existing) {
                    $existing = Student::where('school_id', $schoolId)
                        ->where('name', $name)
                        ->where('classroom', $classroom)
                        ->first();
                }

                if ($existing) {
                    if ($duplicateMode === 'skip') {
                        $skipped++;
                        continue;
                    }

                    // Preserve existing non-empty values when incoming value is empty
                    $patch = array_filter($attributes, fn ($v) => $v !== null && $v !== '' && $v !== '—');
                    $existing->update($patch);
                    $updated++;
                } else {
                    Student::create([
                        'school_id' => $schoolId,
                        ...$attributes,
                    ]);
                    $created++;
                }
            }
        });

        return response()->json([
            'message' => "اكتمل الاستيراد: تمت إضافة {$created} طالب وتحديث {$updated} طالب" . ($skipped > 0 ? " (وتخطّي {$skipped})." : '.'),
            'summary' => [
                'created' => $created,
                'updated' => $updated,
                'skipped' => $skipped,
                'skipped_reasons' => $skippedReasons,
            ],
        ]);
    }

    public function downloadImportTemplate(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, [
                'اسم الطالب',
                'رقم الهوية',
                'الجنسية',
                'تاريخ الميلاد',
                'الصف',
                'الفصل',
                'اسم ولي الأمر',
                'جوال ولي الأمر',
                'رقم الطوارئ',
                'الحالة الصحية',
                'وسيلة النقل',
                'العنوان',
            ]);
            fputcsv($handle, [
                'أحمد بن محمد السهلي',
                '1123456789',
                'سعودي',
                '2014-05-12',
                'الصف السادس الابتدائي',
                'السادس - أ',
                'محمد بن سعد السهلي',
                '0551234567',
                '0507654321',
                'سليم',
                'سيارة خاصة',
                'حي الياسمين',
            ]);
            fclose($handle);
        }, 'قالب_استيراد_طلاب_نور.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function cleanText(?string $val): string
    {
        if ($val === null) {
            return '';
        }

        return trim((string) preg_replace('/\s+/u', ' ', $val));
    }

    private function normalizeDigits(?string $val): string
    {
        if ($val === null) {
            return '';
        }

        $arabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        $latin = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        $converted = str_replace($arabic, $latin, $val);

        return preg_replace('/[^\d]/', '', $converted) ?? '';
    }

    private function normalizeSaudiPhone(?string $val): string
    {
        $digits = $this->normalizeDigits($val);
        if ($digits === '') {
            return '';
        }

        if (str_starts_with($digits, '00966') && strlen($digits) >= 14) {
            $digits = '0' . substr($digits, 5);
        } elseif (str_starts_with($digits, '966') && strlen($digits) >= 12) {
            $digits = '0' . substr($digits, 3);
        } elseif (str_starts_with($digits, '5') && strlen($digits) === 9) {
            $digits = '0' . $digits;
        }

        return $digits;
    }

    private function parseSafeDate(?string $val): ?string
    {
        $clean = $this->cleanText($val);
        if ($clean === '') {
            return null;
        }

        $arabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        $latin = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        $clean = str_replace($arabic, $latin, $clean);

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $clean)) {
            $year = (int) substr($clean, 0, 4);
            if ($year >= 1950 && $year <= 2035) {
                return $clean;
            }
        }

        try {
            $dt = Carbon::parse($clean);
            if ($dt->year >= 1950 && $dt->year <= 2035) {
                return $dt->toDateString();
            }
        } catch (\Throwable) {
            return null;
        }

        return null;
    }

    public function export(Request $request): StreamedResponse
    {
        $students = Student::where('school_id', $request->user()->school_id)
            ->latest()
            ->get();

        return response()->stream(function () use ($students) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, [
                'اسم الطالب', 'رقم الهوية', 'تاريخ الميلاد', 'الجنسية', 'العام الدراسي',
                'الصف', 'الفصل', 'اسم ولي الأمر', 'صلة القرابة', 'جوال ولي الأمر',
                'رقم الطوارئ', 'الحالة الصحية', 'ملاحظات صحية', 'وسيلة النقل', 'العنوان', 'تاريخ التسجيل',
            ]);
            foreach ($students as $s) {
                fputcsv($handle, [
                    $s->name,
                    $s->national_id ?? '',
                    $s->birth_date?->format('Y-m-d') ?? '',
                    $s->nationality ?? '',
                    $s->academic_year,
                    $s->grade ?? '',
                    $s->classroom,
                    $s->guardian_name ?? '',
                    $s->guardian_relation ?? '',
                    $s->parent_phone,
                    $s->emergency_phone ?? '',
                    $s->health_status ?? '',
                    $s->chronic_diseases ?? '',
                    $s->transport_type ?? '',
                    $s->address ?? '',
                    $s->created_at?->format('Y-m-d') ?? '',
                ]);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="students_' . date('Y-m-d') . '.csv"',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateStudent(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'birth_date' => ['nullable', 'date'],
            'nationality' => ['nullable', 'string', 'max:60'],
            'academic_year' => ['required', 'string', 'max:50'],
            'grade' => ['nullable', 'string', 'max:60'],
            'classroom' => ['required', 'string', 'max:100'],
            'parent_phone' => ['required', 'string', 'max:25'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_relation' => ['nullable', 'string', 'max:50'],
            'emergency_phone' => ['nullable', 'string', 'max:30'],
            'health_status' => ['nullable', 'string', 'max:120'],
            'chronic_diseases' => ['nullable', 'string', 'max:1000'],
            'transport_type' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:255'],
        ], [
            'name.required' => 'اسم الطالب مطلوب.',
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'classroom.required' => 'الفصل الدراسي مطلوب.',
            'parent_phone.required' => 'رقم جوال ولي الأمر مطلوب.',
        ]);
    }
}
