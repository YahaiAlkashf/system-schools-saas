<?php

namespace App\Http\Controllers\Principal;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\VicePrincipal;
use App\Services\UnifiedStaffNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VicePrincipalController extends Controller
{
    private const TRACK_LABELS = [
        'general' => 'وكيل شامل',
        'academic' => 'وكيل الشؤون التعليمية',
        'school_affairs' => 'وكيل الشؤون المدرسية',
        'student_affairs' => 'وكيل شؤون الطلاب',
    ];

    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/VicePrincipals');
        }

        $schoolId = $request->user()->school_id;

        $query = User::query()
            ->with('vicePrincipal')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::VICE_PRINCIPAL->value);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('unified_staff_number', 'like', "%{$search}%")
                    ->orWhereHas('vicePrincipal', function ($vq) use ($search) {
                        $vq->where('national_id', 'like', "%{$search}%")
                            ->orWhere('job_number', 'like', "%{$search}%");
                    });
            });
        }

        $total = User::where('school_id', $schoolId)
            ->where('role', UserRole::VICE_PRINCIPAL->value)
            ->count();

        $items = $query->latest()->get()->map(function (User $u) {
            $track = $u->vicePrincipal?->vp_track ?? 'general';

            return [
                'id' => $u->id,
                'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'و',
                'name' => $u->name,
                'title' => self::TRACK_LABELS[$track] ?? 'وكيل المدرسة',
                'vp_track' => $track,
                'staff_type_code' => $u->staff_type_code?->value ?? 'ED',
                'unified_staff_number' => $u->unified_staff_number ?? '',
                'national_id' => $u->vicePrincipal?->national_id ?? '',
                'job_number' => $u->vicePrincipal?->job_number ?? '',
                'qualification' => $u->vicePrincipal?->qualification ?? '',
                'specialty' => $u->vicePrincipal?->specialty ?? '',
                'hire_date' => $u->vicePrincipal?->hire_date ?? '',
                'email' => $u->email,
                'phone' => $u->phone ?: '—',
            ];
        });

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
            'vp_track' => ['nullable', 'string', Rule::in(array_keys(self::TRACK_LABELS))],
            'job_number' => ['nullable', 'string', 'max:30'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم الوكيل مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        $vpTrack = $validated['vp_track'] ?? 'general';
        $staffType = match ($vpTrack) {
            'student_affairs' => StaffTypeCode::SD,
            'school_affairs' => StaffTypeCode::AD,
            default => StaffTypeCode::ED,
        };

        $user = DB::transaction(function () use ($validated, $schoolId, $vpTrack, $staffType) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => isset($validated['national_id']) && trim((string) $validated['national_id']) !== '' ? trim((string) $validated['national_id']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => UserRole::VICE_PRINCIPAL,
                'staff_type_code' => $staffType,
            ]);

            VicePrincipal::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
                'national_id' => $validated['national_id'] ?? null,
                'vp_track' => $vpTrack,
                'job_number' => $validated['job_number'] ?? null,
                'qualification' => $validated['qualification'] ?? null,
                'specialty' => $validated['specialty'] ?? null,
                'hire_date' => $validated['hire_date'] ?? null,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم إضافة الوكيل بنجاح.',
            'item' => $user->load('vicePrincipal'),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isVicePrincipal()) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', 'min:6'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'vp_track' => ['nullable', 'string', Rule::in(array_keys(self::TRACK_LABELS))],
            'job_number' => ['nullable', 'string', 'max:30'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'hire_date' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'اسم الوكيل مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل لمستخدم آخر.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        $vpTrack = $validated['vp_track'] ?? 'general';
        $staffType = match ($vpTrack) {
            'student_affairs' => StaffTypeCode::SD,
            'school_affairs' => StaffTypeCode::AD,
            default => StaffTypeCode::ED,
        };

        DB::transaction(function () use ($user, $validated, $vpTrack, $staffType) {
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
            $user->vicePrincipal()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $user->school_id,
                    'national_id' => $validated['national_id'] ?? null,
                    'vp_track' => $vpTrack,
                    'job_number' => $validated['job_number'] ?? null,
                    'qualification' => $validated['qualification'] ?? null,
                    'specialty' => $validated['specialty'] ?? null,
                    'hire_date' => $validated['hire_date'] ?? null,
                ]
            );
        });

        return response()->json([
            'message' => 'تم تحديث بيانات الوكيل بنجاح.',
            'item' => $user->fresh('vicePrincipal'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isVicePrincipal()) {
            abort(403, 'غير مصرح لك بحذف هذا الحساب.');
        }

        DB::transaction(function () use ($user) {
            $user->vicePrincipal()?->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'تم حذف حساب الوكيل بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $users = User::with('vicePrincipal')
            ->where('school_id', $request->user()->school_id)
            ->where('role', UserRole::VICE_PRINCIPAL->value)
            ->latest()
            ->get();

        return response()->stream(function () use ($users) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['الاسم', 'مسار الوكالة', 'رقم الهوية', 'الرقم الوظيفي', 'المؤهل', 'التخصص', 'تاريخ التكليف', 'البريد الإلكتروني', 'رقم الجوال']);
            foreach ($users as $u) {
                $track = $u->vicePrincipal?->vp_track ?? 'general';
                fputcsv($handle, [
                    $u->name,
                    self::TRACK_LABELS[$track] ?? $track,
                    $u->vicePrincipal?->national_id ?? '',
                    $u->vicePrincipal?->job_number ?? '',
                    $u->vicePrincipal?->qualification ?? '',
                    $u->vicePrincipal?->specialty ?? '',
                    $u->vicePrincipal?->hire_date ?? '',
                    $u->email,
                    $u->phone ?? '',
                ]);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="vice_principals_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
