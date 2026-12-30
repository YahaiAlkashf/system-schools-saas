<?php

namespace App\Http\Controllers\Principal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Counselor;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CounselorController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/Counselors');
        }

        $schoolId = $request->user()->school_id;

        $query = User::query()
            ->with('counselor')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::COUNSELOR->value);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('unified_staff_number', 'like', "%{$search}%")
                    ->orWhereHas('counselor', function ($cq) use ($search) {
                        $cq->where('national_id', 'like', "%{$search}%")
                            ->orWhere('job_number', 'like', "%{$search}%");
                    });
            });
        }

        $total = User::where('school_id', $schoolId)
            ->where('role', UserRole::COUNSELOR->value)
            ->count();

        $items = $query->latest()->get()->map(fn (User $u) => [
            'id' => $u->id,
            'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'م',
            'name' => $u->name,
            'title' => $u->counselor?->assigned_grades ? 'مرشد: ' . $u->counselor->assigned_grades : 'مرشد طلابي',
            'staff_type_code' => $u->staff_type_code?->value ?? 'C',
            'unified_staff_number' => $u->unified_staff_number ?? '',
            'national_id' => $u->counselor?->national_id ?? '',
            'job_number' => $u->counselor?->job_number ?? '',
            'qualification' => $u->counselor?->qualification ?? '',
            'specialty' => $u->counselor?->specialty ?? '',
            'assigned_grades' => $u->counselor?->assigned_grades ?? '',
            'hire_date' => $u->counselor?->hire_date ?? '',
            'email' => $u->email,
            'phone' => $u->phone ?: '—',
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
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['required', 'string', 'min:6'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'job_number' => ['nullable', 'string', 'max:30'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'assigned_grades' => ['nullable', 'string', 'max:120'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم المرشد الطلابي مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        $user = DB::transaction(function () use ($validated, $schoolId) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => isset($validated['national_id']) && trim((string) $validated['national_id']) !== '' ? trim((string) $validated['national_id']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => UserRole::COUNSELOR,
            ]);

            Counselor::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
                'national_id' => $validated['national_id'] ?? null,
                'job_number' => $validated['job_number'] ?? null,
                'qualification' => $validated['qualification'] ?? null,
                'specialty' => $validated['specialty'] ?? null,
                'assigned_grades' => $validated['assigned_grades'] ?? null,
                'hire_date' => $validated['hire_date'] ?? null,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم إضافة المرشد الطلابي بنجاح.',
            'item' => $user->load('counselor'),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isCounselor()) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', 'min:6'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'job_number' => ['nullable', 'string', 'max:30'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'assigned_grades' => ['nullable', 'string', 'max:120'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم المرشد الطلابي مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل لمستخدم آخر.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        DB::transaction(function () use ($user, $validated) {
            $data = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
            ];

            if (! empty($validated['password'])) {
                $data['password'] = Hash::make($validated['password']);
            }

            $user->update($data);
            $user->counselor()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $user->school_id,
                    'national_id' => $validated['national_id'] ?? null,
                    'job_number' => $validated['job_number'] ?? null,
                    'qualification' => $validated['qualification'] ?? null,
                    'specialty' => $validated['specialty'] ?? null,
                    'assigned_grades' => $validated['assigned_grades'] ?? null,
                    'hire_date' => $validated['hire_date'] ?? null,
                ]
            );
        });

        return response()->json([
            'message' => 'تم تحديث بيانات المرشد الطلابي بنجاح.',
            'item' => $user->fresh('counselor'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isCounselor()) {
            abort(403, 'غير مصرح لك بحذف هذا الحساب.');
        }

        DB::transaction(function () use ($user) {
            $user->counselor()?->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'تم حذف حساب المرشد الطلابي بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $users = User::with('counselor')
            ->where('school_id', $request->user()->school_id)
            ->where('role', UserRole::COUNSELOR->value)
            ->latest()
            ->get();

        return response()->stream(function () use ($users) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['الاسم', 'رقم الهوية', 'الرقم الوظيفي', 'المؤهل', 'التخصص', 'الصفوف المسندة', 'تاريخ المباشرة', 'البريد الإلكتروني', 'رقم الجوال']);
            foreach ($users as $u) {
                fputcsv($handle, [
                    $u->name,
                    $u->counselor?->national_id ?? '',
                    $u->counselor?->job_number ?? '',
                    $u->counselor?->qualification ?? '',
                    $u->counselor?->specialty ?? '',
                    $u->counselor?->assigned_grades ?? '',
                    $u->counselor?->hire_date ?? '',
                    $u->email,
                    $u->phone ?? '',
                ]);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="counselors_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
