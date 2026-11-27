<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the super admin dashboard view.
     */
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/Dashboard');
    }

    /**
     * Return live dashboard statistics and recent schools as JSON for Axios.
     */
    public function data(Request $request): JsonResponse
    {
        $totalSchools = School::count();
        $activeSchools = School::where('is_active', true)->count();
        $inactiveSchools = $totalSchools - $activeSchools;
        $newSchoolsThisMonth = School::where('created_at', '>=', now()->startOfMonth())->count();

        $totalStaff = User::whereNotNull('school_id')->count();
        $totalStudents = Student::count();
        $totalTeachers = Teacher::count();
        $totalUsers = $totalStaff + $totalStudents;

        $recentSchools = School::query()
            ->withCount(['users', 'students', 'teachers'])
            ->latest()
            ->take(6)
            ->get()
            ->map(function ($school) {
                return [
                    'id' => $school->id,
                    'code' => 'SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
                    'name' => $school->name,
                    'initial' => mb_substr($school->name, 0, 1, 'UTF-8'),
                    'is_active' => (bool) $school->is_active,
                    'status' => $school->is_active ? 'active' : 'inactive',
                    'statusLabel' => $school->is_active ? 'نشط بالكامل' : 'معطلة',
                    'accounts' => (int) ($school->users_count + $school->students_count),
                    'users_count' => (int) $school->users_count,
                    'students_count' => (int) $school->students_count,
                    'teachers_count' => (int) $school->teachers_count,
                    'joinDate' => $school->created_at ? $school->created_at->format('Y-m-d') : null,
                    'joinAgo' => $school->created_at ? $school->created_at->diffForHumans() : '',
                ];
            });

        return response()->json([
            'stats' => [
                'total_schools' => $totalSchools,
                'active_schools' => $activeSchools,
                'inactive_schools' => $inactiveSchools,
                'new_schools_this_month' => $newSchoolsThisMonth,
                'total_users' => $totalUsers,
                'total_staff' => $totalStaff,
                'total_students' => $totalStudents,
                'total_teachers' => $totalTeachers,
            ],
            'recent_schools' => $recentSchools,
        ]);
    }
}
