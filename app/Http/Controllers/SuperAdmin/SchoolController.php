<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\StoreSchoolRequest;
use App\Http\Requests\SuperAdmin\UpdateSchoolRequest;
use App\Models\School;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolController extends Controller
{
    /**
     * Display a listing of schools (Inertia or JSON for Axios).
     */
    public function index(Request $request): Response|JsonResponse
    {
        $query = School::query()->withCount([
            'users',
            'students',
            'teachers',
            'vicePrincipals',
            'counselors',
            'administrativeStaff',
        ]);

        // Multi-field search
        if ($search = $request->input('search')) {
            $cleanCode = preg_replace('/[^0-9]/', '', $search);

            $query->where(function ($q) use ($search, $cleanCode) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('stage', 'like', "%{$search}%");

                if (! empty($cleanCode)) {
                    $q->orWhere('id', (int) $cleanCode);
                }
            });
        }

        // Filter by status (active/inactive)
        if ($request->has('status') && $request->input('status') !== 'all') {
            $isActive = $request->input('status') === 'active';
            $query->where('is_active', $isActive);
        }

        $perPage = $request->input('per_page', 6);
        $paginator = $query->latest()->paginate($perPage)->withQueryString();

        $formattedItems = collect($paginator->items())->map(function ($school) {
            $totalAccounts = (int) ($school->users_count + $school->students_count);

            return [
                'id' => $school->id,
                'code' => '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
                'name' => $school->name,
                'initial' => mb_substr($school->name, 0, 1, 'UTF-8'),
                'stage' => $school->stage ?? 'مجمع كامل',
                'city' => $school->city ?? 'الرياض',
                'is_active' => (bool) $school->is_active,
                'is_trial' => (bool) $school->is_trial,
                'subscription_price' => $school->subscription_price !== null ? (float) $school->subscription_price : null,
                'subscription_ends_at' => $school->subscription_ends_at?->toDateString(),
                'days_remaining' => $school->daysRemaining(),
                'subscription_status' => $school->subscriptionStatus(),
                'status' => $school->is_active ? 'active' : 'inactive',
                'statusLabel' => $school->is_active ? 'نشطة' : 'معلقة',
                'accounts' => $totalAccounts,
                'users_count' => (int) $school->users_count,
                'students_count' => (int) $school->students_count,
                'teachers_count' => (int) $school->teachers_count,
                'joinDate' => $school->created_at ? $school->created_at->translatedFormat('d F Y') : '—',
                'joinDateIso' => $school->created_at ? $school->created_at->format('Y-m-d') : null,
                'joinAgo' => $school->created_at ? $school->created_at->diffForHumans() : '',
            ];
        });

        $stats = [
            'total_schools' => School::count(),
            'active_schools' => School::where('is_active', true)->count(),
            'inactive_schools' => School::where('is_active', false)->count(),
            'total_users' => User::whereNotNull('school_id')->count(),
        ];

        $schoolsData = [
            'data' => $formattedItems,
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'schools' => $schoolsData,
                'stats' => $stats,
            ]);
        }

        return Inertia::render('SuperAdmin/Schools', [
            'initialSchools' => $schoolsData,
            'filters' => $request->only(['search', 'status']),
            'stats' => $stats,
        ]);
    }

    /**
     * Store a newly created school in storage.
     */
    public function store(StoreSchoolRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $school = DB::transaction(function () use ($validated, $request) {
            $school = School::create([
                'name' => $validated['name'],
                'stage' => $validated['stage'] ?? 'مجمع كامل',
                'city' => $validated['city'] ?? 'الرياض',
                'is_active' => $request->boolean('is_active', true),
            ]);

            // If an admin email was provided, create a principal user for this school
            if (! empty($validated['admin_email'])) {
                User::create([
                    'school_id' => $school->id,
                    'name' => 'مدير ' . $school->name,
                    'email' => $validated['admin_email'],
                    'password' => Hash::make('12345678'),
                    'role' => UserRole::PRINCIPAL,
                ]);
            }

            return $school;
        });

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم إنشاء المدرسة بنجاح.',
                'school' => $school,
            ], 201);
        }

        return redirect()->back()->with('success', 'تم إنشاء المدرسة بنجاح.');
    }

    /**
     * Display the specified school with its staff counts.
     */
    public function show(Request $request, School $school): Response|JsonResponse
    {
        $roleCounts = [
            'principal' => $school->users()->where('role', UserRole::PRINCIPAL->value)->count(),
            'teacher' => $school->users()->where('role', UserRole::TEACHER->value)->count(),
            'vice_principal' => $school->users()->where('role', UserRole::VICE_PRINCIPAL->value)->count(),
            'counselor' => $school->users()->where('role', UserRole::COUNSELOR->value)->count(),
            'admin_staff' => $school->users()->where('role', UserRole::ADMIN_STAFF->value)->count(),
            'student' => $school->students()->count(),
        ];

        $schoolData = [
            'id' => $school->id,
            'code' => '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
            'name' => $school->name,
            'initial' => mb_substr($school->name, 0, 1, 'UTF-8'),
            'stage' => $school->stage ?? 'مجمع كامل',
            'city' => $school->city ?? 'الرياض',
            'is_active' => (bool) $school->is_active,
            'statusLabel' => $school->is_active ? 'نشطة' : 'معلقة',
            'joinDate' => $school->created_at ? $school->created_at->translatedFormat('d F Y') : '—',
        ];

        if ($request->wantsJson()) {
            $users = $school->users()
                ->with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
                ->latest()
                ->paginate(15);

            return response()->json([
                'school' => $schoolData,
                'roleCounts' => $roleCounts,
                'users' => $users,
            ]);
        }

        return Inertia::render('SuperAdmin/SchoolDetails', [
            'school' => $schoolData,
            'initialRoleCounts' => $roleCounts,
        ]);
    }

    /**
     * Update the specified school in storage.
     */
    public function update(UpdateSchoolRequest $request, School $school): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $school->update([
            'name' => $validated['name'],
            'stage' => $validated['stage'] ?? $school->stage,
            'city' => $validated['city'] ?? $school->city,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $school->is_active,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم تحديث بيانات المدرسة بنجاح.',
                'school' => $school,
            ]);
        }

        return redirect()->back()->with('success', 'تم تحديث بيانات المدرسة بنجاح.');
    }

    /**
     * Toggle the active status of the school.
     */
    public function toggleStatus(Request $request, School $school): RedirectResponse|JsonResponse
    {
        $school->update([
            'is_active' => ! $school->is_active,
        ]);

        $statusText = $school->is_active ? 'تفعيل' : 'تعطيل';

        if ($request->wantsJson()) {
            return response()->json([
                'message' => "تم {$statusText} المدرسة بنجاح.",
                'school' => $school,
            ]);
        }

        return redirect()->back()->with('success', "تم {$statusText} المدرسة بنجاح.");
    }

    /**
     * Remove the specified school from storage.
     */
    public function destroy(Request $request, School $school): RedirectResponse|JsonResponse
    {
        $school->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم حذف المدرسة وجميع بياناتها بنجاح.',
            ]);
        }

        return redirect()->back()->with('success', 'تم حذف المدرسة وجميع بياناتها بنجاح.');
    }

    /**
     * Export schools list to Excel / CSV format with UTF-8 BOM.
     */
    public function export(): StreamedResponse
    {
        $schools = School::withCount(['users', 'students', 'teachers'])->latest()->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="schools_export_' . date('Y-m-d') . '.csv"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($schools) {
            $handle = fopen('php://output', 'w');
            // Write UTF-8 BOM so Excel opens Arabic properly
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['كود المدرسة', 'اسم المدرسة', 'المرحلة', 'المدينة', 'الحالة', 'عدد المستخدمين', 'عدد المعلمين', 'عدد الطلاب', 'تاريخ الإضافة']);

            foreach ($schools as $school) {
                fputcsv($handle, [
                    '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
                    $school->name,
                    $school->stage ?? 'مجمع كامل',
                    $school->city ?? 'الرياض',
                    $school->is_active ? 'نشطة' : 'معلقة',
                    $school->users_count + $school->students_count,
                    $school->teachers_count,
                    $school->students_count,
                    $school->created_at ? $school->created_at->format('Y-m-d') : '',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }
}
