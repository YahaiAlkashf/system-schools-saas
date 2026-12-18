<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\StoreSchoolUserRequest;
use App\Http\Requests\SuperAdmin\UpdateSchoolUserRequest;
use App\Models\AdministrativeStaff;
use App\Models\Counselor;
use App\Models\School;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolUserController extends Controller
{
    /**
     * Display a listing of users belonging to a school.
     */
    public function index(Request $request, ?School $school = null): Response|JsonResponse
    {
        $query = User::query()->whereNotNull('school_id')
            ->with(['school', 'teacher', 'vicePrincipal', 'counselor', 'administrativeStaff']);

        if ($school) {
            $query->where('school_id', $school->id);
        } elseif ($request->filled('school_id')) {
            $query->where('school_id', $request->input('school_id'));
        }

        if ($role = $request->input('role')) {
            $query->where('role', $role);
        }

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('national_id', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhereHas('teacher', function ($tq) use ($search) {
                        $tq->where('subject', 'like', "%{$search}%");
                    });
            });
        }

        $perPage = (int) $request->input('per_page', 6);
        $paginator = $query->latest()->paginate($perPage)->withQueryString();

        $formattedUsers = collect($paginator->items())->map(function (User $user) {
            $roleValue = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;

            return [
                'id' => $user->id,
                'school_id' => $user->school_id,
                'name' => $user->name,
                'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $user->name), 0, 1, 'UTF-8') ?: 'م',
                'email' => $user->email,
                'national_id' => $user->national_id,
                'phone' => $user->phone,
                'role' => $roleValue,
                'role_label' => $this->getRoleArabicLabel($roleValue),
                'subject' => $user->teacher?->subject,
                'created_at' => $user->created_at ? $user->created_at->translatedFormat('d F Y') : '—',
            ];
        });

        $usersData = [
            'data' => $formattedUsers,
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
        ];

        $roleCounts = null;
        if ($school) {
            $roleCounts = [
                'principal' => $school->users()->where('role', UserRole::PRINCIPAL->value)->count(),
                'teacher' => $school->users()->where('role', UserRole::TEACHER->value)->count(),
                'vice_principal' => $school->users()->where('role', UserRole::VICE_PRINCIPAL->value)->count(),
                'counselor' => $school->users()->where('role', UserRole::COUNSELOR->value)->count(),
                'admin_staff' => $school->users()->where('role', UserRole::ADMIN_STAFF->value)->count(),
                'student' => $school->students()->count(),
            ];
        }

        if ($request->wantsJson()) {
            return response()->json([
                'users' => $usersData,
                'roleCounts' => $roleCounts,
            ]);
        }

        $schools = School::where('is_active', true)->select('id', 'name')->get();

        return Inertia::render('SuperAdmin/SchoolUsers', [
            'users' => $usersData,
            'currentSchool' => $school,
            'schools' => $schools,
            'roleCounts' => $roleCounts,
            'filters' => $request->only(['search', 'role', 'school_id']),
        ]);
    }

    /**
     * Store a newly created school user in storage with appropriate profile.
     */
    public function store(StoreSchoolUserRequest $request, ?School $school = null): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();
        $schoolId = $school ? $school->id : $validated['school_id'];

        $createdUser = DB::transaction(function () use ($validated, $schoolId) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => isset($validated['national_id']) && trim((string) $validated['national_id']) !== '' ? trim((string) $validated['national_id']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
            ]);

            $this->createRoleProfile($user, $validated['role'], $schoolId, $validated['subject'] ?? null);

            return $user;
        });

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم إضافة مستخدم المدرسة بنجاح.',
                'user' => $createdUser->fresh(['school', 'teacher', 'vicePrincipal', 'counselor', 'administrativeStaff']),
            ], 201);
        }

        return redirect()->back()->with('success', 'تم إضافة مستخدم المدرسة بنجاح.');
    }

    /**
     * Update the specified school user in storage.
     */
    public function update(UpdateSchoolUserRequest $request, User $user): RedirectResponse|JsonResponse
    {
        if ($user->isSuperAdmin()) {
            abort(403, 'غير مسموح بتعديل مدير النظام من هذا المسار.');
        }

        $validated = $request->validated();

        DB::transaction(function () use ($user, $validated) {
            $updateData = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'national_id' => array_key_exists('national_id', $validated)
                    ? (trim((string) ($validated['national_id'] ?? '')) !== '' ? trim((string) $validated['national_id']) : null)
                    : $user->national_id,
                'phone' => $validated['phone'] ?? null,
                'role' => $validated['role'],
            ];

            if (! empty($validated['password'])) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $oldRole = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;
            $newRole = $validated['role'];

            $user->update($updateData);

            if ($oldRole !== $newRole) {
                $user->teacher()?->delete();
                $user->vicePrincipal()?->delete();
                $user->counselor()?->delete();
                $user->administrativeStaff()?->delete();

                $this->createRoleProfile($user, $newRole, $user->school_id, $validated['subject'] ?? null);
            } elseif ($newRole === UserRole::TEACHER->value) {
                $user->teacher()->updateOrCreate(
                    ['user_id' => $user->id],
                    ['school_id' => $user->school_id, 'subject' => $validated['subject'] ?? null]
                );
            }
        });

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم تحديث بيانات المستخدم بنجاح.',
                'user' => $user->fresh(['school', 'teacher', 'vicePrincipal', 'counselor', 'administrativeStaff']),
            ]);
        }

        return redirect()->back()->with('success', 'تم تحديث بيانات المستخدم بنجاح.');
    }

    /**
     * Remove the specified school user from storage.
     */
    public function destroy(Request $request, User $user): RedirectResponse|JsonResponse
    {
        if ($user->isSuperAdmin()) {
            abort(403, 'لا يمكن حذف مدير النظام.');
        }

        DB::transaction(function () use ($user) {
            $user->teacher()?->delete();
            $user->vicePrincipal()?->delete();
            $user->counselor()?->delete();
            $user->administrativeStaff()?->delete();
            $user->delete();
        });

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم حذف المستخدم بنجاح.',
            ]);
        }

        return redirect()->back()->with('success', 'تم حذف المستخدم بنجاح.');
    }

    /**
     * Export school staff to Excel / CSV format with UTF-8 BOM.
     */
    public function export(Request $request, School $school): StreamedResponse
    {
        $query = $school->users()->with(['teacher']);

        if ($role = $request->input('role')) {
            $query->where('role', $role);
        }

        $users = $query->latest()->get();
        $filename = 'school_' . $school->id . '_staff_' . date('Y-m-d') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($users, $school) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['المدرسة', 'الاسم', 'الدور الوظيفي', 'المادة الدراسية', 'البريد الإلكتروني', 'رقم الهاتف', 'تاريخ الإضافة']);

            foreach ($users as $user) {
                $roleValue = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;
                fputcsv($handle, [
                    $school->name,
                    $user->name,
                    $this->getRoleArabicLabel($roleValue),
                    $user->teacher?->subject ?? '—',
                    $user->email,
                    $user->phone ?? '—',
                    $user->created_at ? $user->created_at->format('Y-m-d') : '',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Helper to create profile records according to the role.
     */
    protected function createRoleProfile(User $user, string $role, int $schoolId, ?string $subject = null): void
    {
        match ($role) {
            UserRole::TEACHER->value => Teacher::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
                'subject' => $subject,
            ]),
            UserRole::VICE_PRINCIPAL->value => VicePrincipal::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
            ]),
            UserRole::COUNSELOR->value => Counselor::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
            ]),
            UserRole::ADMIN_STAFF->value => AdministrativeStaff::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
            ]),
            default => null,
        };
    }

    /**
     * Helper to get clean Arabic label for a role.
     */
    protected function getRoleArabicLabel(string $role): string
    {
        return match ($role) {
            UserRole::PRINCIPAL->value => 'مدير المدرسة',
            UserRole::TEACHER->value => 'معلم',
            UserRole::VICE_PRINCIPAL->value => 'وكيل المدرسة',
            UserRole::COUNSELOR->value => 'مرشد طلابي',
            UserRole::ADMIN_STAFF->value => 'إداري',
            default => $role,
        };
    }
}
