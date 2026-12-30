<?php

namespace App\Http\Controllers\Principal;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreTeacherRequest;
use App\Http\Requests\Principal\UpdateTeacherRequest;
use App\Services\UnifiedStaffNumberService;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TeacherController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/Teachers');
        }

        $schoolId = $request->user()->school_id;

        $query = User::query()
            ->with('teacher')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('unified_staff_number', 'like', "%{$search}%")
                    ->orWhereHas('teacher', function ($tq) use ($search) {
                        $tq->where('subject', 'like', "%{$search}%")
                            ->orWhere('national_id', 'like', "%{$search}%")
                            ->orWhere('job_number', 'like', "%{$search}%")
                            ->orWhere('specialty', 'like', "%{$search}%");
                    });
            });
        }

        $total = User::where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->count();

        $items = $query->latest()->get()->map(fn (User $u) => [
            'id' => $u->id,
            'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'م',
            'name' => $u->name,
            'rank' => ($u->staff_type_code instanceof StaffTypeCode ? $u->staff_type_code->label() : 'معلم'),
            'staff_type_code' => ($u->staff_type_code instanceof StaffTypeCode ? $u->staff_type_code->value : StaffTypeCode::T->value),
            'staff_type_label' => ($u->staff_type_code instanceof StaffTypeCode ? $u->staff_type_code->label() : StaffTypeCode::T->label()),
            'unified_staff_number' => $u->unified_staff_number ?? '',
            'subject' => $u->teacher?->subject ?? '—',
            'national_id' => $u->teacher?->national_id ?? '',
            'job_number' => $u->teacher?->job_number ?? '',
            'job_title' => $u->teacher?->job_title ?? 'معلم ممارس',
            'rank_level' => $u->teacher?->rank_level ?? '',
            'current_work' => $u->teacher?->current_work ?? 'معلم',
            'specialty' => $u->teacher?->specialty ?? ($u->teacher?->subject ?? ''),
            'qualification' => $u->teacher?->qualification ?? 'بكالوريوس',
            'qualification_date' => $u->teacher?->qualification_date ?? '',
            'professional_license' => $u->teacher?->professional_license ?? 'نعم',
            'weekly_quota' => $u->teacher?->weekly_quota ?? '',
            'hire_date' => $u->teacher?->hire_date ?? '',
            'email' => $u->email,
            'phone' => $u->phone ?: '—',
        ]);

        return response()->json([
            'items' => $items,
            'total' => $total,
        ]);
    }

    public function store(StoreTeacherRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $validated = $request->validated();
        $staffType = StaffTypeCode::tryFrom((string) ($validated['staff_type_code'] ?? 'T')) ?? StaffTypeCode::T;

        $user = DB::transaction(function () use ($validated, $schoolId, $staffType) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => isset($validated['national_id']) && trim((string) $validated['national_id']) !== '' ? trim((string) $validated['national_id']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => UserRole::TEACHER,
                'staff_type_code' => $staffType,
            ]);

            Teacher::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
                'subject' => $validated['subject'],
                'national_id' => $validated['national_id'] ?? null,
                'job_number' => $validated['job_number'] ?? null,
                'job_title' => $validated['job_title'] ?? 'معلم ممارس',
                'rank_level' => $validated['rank_level'] ?? null,
                'current_work' => $validated['current_work'] ?? 'معلم',
                'specialty' => $validated['specialty'] ?? $validated['subject'],
                'qualification' => $validated['qualification'] ?? 'بكالوريوس',
                'qualification_date' => $validated['qualification_date'] ?? null,
                'professional_license' => $validated['professional_license'] ?? 'نعم',
                'weekly_quota' => $validated['weekly_quota'] ?? null,
                'hire_date' => $validated['hire_date'] ?? null,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم إضافة المعلم بنجاح.',
            'item' => $user->load('teacher'),
        ], 201);
    }

    public function update(UpdateTeacherRequest $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isTeacher()) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validated();
        $staffType = StaffTypeCode::tryFrom((string) ($validated['staff_type_code'] ?? ($user->staff_type_code?->value ?? 'T'))) ?? StaffTypeCode::T;

        DB::transaction(function () use ($user, $validated, $staffType) {
            $data = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'staff_type_code' => $staffType,
            ];
            if ($user->staff_type_code !== $staffType) {
                $user->staff_type_code = $staffType;
                $data['unified_staff_number'] = app(UnifiedStaffNumberService::class)->generateForUser($user);
            }

            if (! empty($validated['password'])) {
                $data['password'] = Hash::make($validated['password']);
            }

            $user->update($data);
            $user->teacher()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $user->school_id,
                    'subject' => $validated['subject'],
                    'national_id' => $validated['national_id'] ?? null,
                    'job_number' => $validated['job_number'] ?? null,
                    'job_title' => $validated['job_title'] ?? 'معلم ممارس',
                    'rank_level' => $validated['rank_level'] ?? null,
                    'current_work' => $validated['current_work'] ?? 'معلم',
                    'specialty' => $validated['specialty'] ?? $validated['subject'],
                    'qualification' => $validated['qualification'] ?? 'بكالوريوس',
                    'qualification_date' => $validated['qualification_date'] ?? null,
                    'professional_license' => $validated['professional_license'] ?? 'نعم',
                    'weekly_quota' => $validated['weekly_quota'] ?? null,
                    'hire_date' => $validated['hire_date'] ?? null,
                ]
            );
        });

        return response()->json([
            'message' => 'تم تحديث بيانات المعلم بنجاح.',
            'item' => $user->fresh('teacher'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isTeacher()) {
            abort(403, 'غير مصرح لك بحذف هذا الحساب.');
        }

        DB::transaction(function () use ($user) {
            $user->teacher()?->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'تم حذف حساب المعلم بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $users = User::with('teacher')
            ->where('school_id', $request->user()->school_id)
            ->where('role', UserRole::TEACHER->value)
            ->latest()
            ->get();

        return response()->stream(function () use ($users) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, [
                'الاسم', 'رقم الهوية', 'الرقم الوظيفي', 'المادة الدراسية', 'المسمى الوظيفي',
                'المستوى والدرجة', 'المؤهل', 'التخصص', 'الرخصة المهنية', 'النصاب الأسبوعي',
                'تاريخ المباشرة', 'البريد الإلكتروني', 'رقم الجوال',
            ]);
            foreach ($users as $u) {
                fputcsv($handle, [
                    $u->name,
                    $u->teacher?->national_id ?? '',
                    $u->teacher?->job_number ?? '',
                    $u->teacher?->subject ?? '',
                    $u->teacher?->job_title ?? '',
                    $u->teacher?->rank_level ?? '',
                    $u->teacher?->qualification ?? '',
                    $u->teacher?->specialty ?? '',
                    $u->teacher?->professional_license ?? '',
                    $u->teacher?->weekly_quota ?? '',
                    $u->teacher?->hire_date ?? '',
                    $u->email,
                    $u->phone ?? '',
                ]);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="teachers_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
