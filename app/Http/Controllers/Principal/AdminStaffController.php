<?php

namespace App\Http\Controllers\Principal;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreAdminStaffRequest;
use App\Http\Requests\Principal\UpdateAdminStaffRequest;
use App\Services\UnifiedStaffNumberService;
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
            ->whereIn('role', [UserRole::ADMIN_STAFF->value, UserRole::GUARD->value]);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('unified_staff_number', 'like', "%{$search}%")
                    ->orWhereHas('administrativeStaff', function ($aq) use ($search) {
                        $aq->where('national_id', 'like', "%{$search}%")
                            ->orWhere('job_title', 'like', "%{$search}%")
                            ->orWhere('job_number', 'like', "%{$search}%");
                    });
            });
        }

        $total = User::where('school_id', $schoolId)
            ->whereIn('role', [UserRole::ADMIN_STAFF->value, UserRole::GUARD->value])
            ->count();

        $items = $query->latest()->get()->map(fn (User $u) => [
            'id' => $u->id,
            'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'إ',
            'name' => $u->name,
            'title' => $u->administrativeStaff?->job_title ?: ($u->isGuard() ? 'حارس / أمن مدرسي' : 'كادر إداري'),
            'staff_type_code' => ($u->staff_type_code instanceof StaffTypeCode ? $u->staff_type_code->value : ($u->isGuard() ? StaffTypeCode::G->value : StaffTypeCode::R->value)),
            'staff_type_label' => ($u->staff_type_code instanceof StaffTypeCode ? $u->staff_type_code->label() : ($u->isGuard() ? StaffTypeCode::G->label() : StaffTypeCode::R->label())),
            'unified_staff_number' => $u->unified_staff_number ?? '',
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

    public function store(StoreAdminStaffRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $validated = $request->validated();
        $staffType = StaffTypeCode::tryFrom((string) ($validated['staff_type_code'] ?? 'R')) ?? StaffTypeCode::R;
        $role = $staffType === StaffTypeCode::G ? UserRole::GUARD : UserRole::ADMIN_STAFF;

        $user = DB::transaction(function () use ($validated, $schoolId, $staffType, $role) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => isset($validated['national_id']) && trim((string) $validated['national_id']) !== '' ? trim((string) $validated['national_id']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => $role,
                'staff_type_code' => $staffType,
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

    public function update(UpdateAdminStaffRequest $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || (! $user->isAdminStaff() && ! $user->isGuard())) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validated();
        $staffType = StaffTypeCode::tryFrom((string) ($validated['staff_type_code'] ?? ($user->isGuard() ? 'G' : 'R'))) ?? StaffTypeCode::R;
        $role = $staffType === StaffTypeCode::G ? UserRole::GUARD : UserRole::ADMIN_STAFF;

        DB::transaction(function () use ($user, $validated, $staffType, $role) {
            $data = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'role' => $role,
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
        if ($user->school_id !== $request->user()->school_id || (! $user->isAdminStaff() && ! $user->isGuard())) {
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
            ->whereIn('role', [UserRole::ADMIN_STAFF->value, UserRole::GUARD->value])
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
