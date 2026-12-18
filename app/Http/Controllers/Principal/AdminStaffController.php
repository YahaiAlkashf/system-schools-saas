<?php

namespace App\Http\Controllers\Principal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AdministrativeStaff;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminStaffController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/AdminStaff');
        }

        $schoolId = $request->user()->school_id;

        $query = User::query()
            ->with('administrativeStaff')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::ADMIN_STAFF->value);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhereHas('administrativeStaff', function ($aq) use ($search) {
                        $aq->where('national_id', 'like', "%{$search}%")
                            ->orWhere('job_title', 'like', "%{$search}%")
                            ->orWhere('job_number', 'like', "%{$search}%");
                    });
            });
        }

        $total = User::where('school_id', $schoolId)
            ->where('role', UserRole::ADMIN_STAFF->value)
            ->count();

        $items = $query->latest()->get()->map(fn (User $u) => [
            'id' => $u->id,
            'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'إ',
            'name' => $u->name,
            'title' => $u->administrativeStaff?->job_title ?: 'كادر إداري',
            'national_id' => $u->administrativeStaff?->national_id ?? '',
            'job_title' => $u->administrativeStaff?->job_title ?? '',
            'job_number' => $u->administrativeStaff?->job_number ?? '',
            'department' => $u->administrativeStaff?->department ?? '',
            'qualification' => $u->administrativeStaff?->qualification ?? '',
            'hire_date' => $u->administrativeStaff?->hire_date ?? '',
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
            'job_title' => ['nullable', 'string', 'max:100'],
            'job_number' => ['nullable', 'string', 'max:30'],
            'department' => ['nullable', 'string', 'max:100'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم الإداري مطلوب.',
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
                'role' => UserRole::ADMIN_STAFF,
            ]);

            AdministrativeStaff::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
                'national_id' => $validated['national_id'] ?? null,
                'job_title' => $validated['job_title'] ?? null,
                'job_number' => $validated['job_number'] ?? null,
                'department' => $validated['department'] ?? null,
                'qualification' => $validated['qualification'] ?? null,
                'hire_date' => $validated['hire_date'] ?? null,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم إضافة الإداري بنجاح.',
            'item' => $user->load('administrativeStaff'),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isAdminStaff()) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', 'min:6'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'job_number' => ['nullable', 'string', 'max:30'],
            'department' => ['nullable', 'string', 'max:100'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم الإداري مطلوب.',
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
            $user->administrativeStaff()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $user->school_id,
                    'national_id' => $validated['national_id'] ?? null,
                    'job_title' => $validated['job_title'] ?? null,
                    'job_number' => $validated['job_number'] ?? null,
                    'department' => $validated['department'] ?? null,
                    'qualification' => $validated['qualification'] ?? null,
                    'hire_date' => $validated['hire_date'] ?? null,
                ]
            );
        });

        return response()->json([
            'message' => 'تم تحديث بيانات الإداري بنجاح.',
            'item' => $user->fresh('administrativeStaff'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isAdminStaff()) {
            abort(403, 'غير مصرح لك بحذف هذا الحساب.');
        }

        DB::transaction(function () use ($user) {
            $user->administrativeStaff()?->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'تم حذف حساب الإداري بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $users = User::with('administrativeStaff')
            ->where('school_id', $request->user()->school_id)
            ->where('role', UserRole::ADMIN_STAFF->value)
            ->latest()
            ->get();

        return response()->stream(function () use ($users) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['الاسم', 'المسمى الوظيفي', 'رقم الهوية', 'الرقم الوظيفي', 'القسم', 'المؤهل', 'تاريخ المباشرة', 'البريد الإلكتروني', 'رقم الجوال']);
            foreach ($users as $u) {
                fputcsv($handle, [
                    $u->name,
                    $u->administrativeStaff?->job_title ?? '',
                    $u->administrativeStaff?->national_id ?? '',
                    $u->administrativeStaff?->job_number ?? '',
                    $u->administrativeStaff?->department ?? '',
                    $u->administrativeStaff?->qualification ?? '',
                    $u->administrativeStaff?->hire_date ?? '',
                    $u->email,
                    $u->phone ?? '',
                ]);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="admin_staff_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
