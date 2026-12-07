<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\SchoolClassroom;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $user->school_id;

        $studentsCount = Student::where('school_id', $schoolId)->count();
        $classroomsCount = SchoolClassroom::where('school_id', $schoolId)->count();
        $teachersCount = User::where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->count();
        $todayWaitingsCount = WaitingAssignment::where('school_id', $schoolId)
            ->whereDate('waiting_date', now()->toDateString())
            ->count();

        $myPendingCount = SchoolFormRecord::where('school_id', $schoolId)
            ->where('created_by', $user->id)
            ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
            ->count();

        $myReturnedCount = SchoolFormRecord::where('school_id', $schoolId)
            ->where('created_by', $user->id)
            ->where('status', SchoolFormStatus::RETURNED->value)
            ->count();

        return Inertia::render('VicePrincipal/Dashboard', [
            'stats' => [
                'students_count' => $studentsCount,
                'classrooms_count' => $classroomsCount,
                'teachers_count' => $teachersCount,
                'today_waitings_count' => $todayWaitingsCount,
                'my_pending_count' => $myPendingCount,
                'my_returned_count' => $myReturnedCount,
            ],
        ]);
    }
}
