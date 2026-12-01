<?php

namespace App\Http\Controllers\Principal;

use App\Enums\IhsanCampaignStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AssignmentRecord;
use App\Models\Circular;
use App\Models\IhsanCampaign;
use App\Models\IhsanDonation;
use App\Models\SchoolClassroom;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $roleCounts = User::query()
            ->selectRaw('role, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->groupBy('role')
            ->pluck('cnt', 'role');

        $teachersCount = (int) ($roleCounts[UserRole::TEACHER->value] ?? 0);
        $vicePrincipalsCount = (int) ($roleCounts[UserRole::VICE_PRINCIPAL->value] ?? 0);
        $counselorsCount = (int) ($roleCounts[UserRole::COUNSELOR->value] ?? 0);
        $adminStaffCount = (int) ($roleCounts[UserRole::ADMIN_STAFF->value] ?? 0);

        $studentsCount = Student::where('school_id', $schoolId)->count();
        $classroomsCount = SchoolClassroom::where('school_id', $schoolId)->count();
        $timetableEntriesCount = TimetableEntry::where('school_id', $schoolId)->count();
        $todayWaitingsCount = WaitingAssignment::where('school_id', $schoolId)
            ->whereDate('waiting_date', now()->toDateString())
            ->count();

        $recordsTotal = SchoolFormRecord::where('school_id', $schoolId)->count()
            + AssignmentRecord::where('school_id', $schoolId)->count()
            + Circular::where('school_id', $schoolId)->count();

        // Active Ihsan campaigns summary
        $activeCampaigns = IhsanCampaign::query()
            ->where('school_id', $schoolId)
            ->where('status', IhsanCampaignStatus::ACTIVE->value)
            ->get(['id', 'title', 'target_amount']);

        $activeIds = $activeCampaigns->pluck('id');
        $totalTarget = (float) $activeCampaigns->sum('target_amount');
        $totalRaised = $activeIds->isNotEmpty()
            ? (float) IhsanDonation::where('school_id', $schoolId)->whereIn('campaign_id', $activeIds)->sum('amount')
            : 0.0;
        $donationsCount = $activeIds->isNotEmpty()
            ? IhsanDonation::where('school_id', $schoolId)->whereIn('campaign_id', $activeIds)->count()
            : 0;
        $progressPercent = $totalTarget > 0
            ? min(100, (int) round(($totalRaised / $totalTarget) * 100))
            : 0;

        return Inertia::render('Principal/Dashboard', [
            'stats' => [
                'students_count' => $studentsCount,
                'classrooms_count' => $classroomsCount,
                'teachers_count' => $teachersCount,
                'timetable_entries_count' => $timetableEntriesCount,
                'vice_principals_count' => $vicePrincipalsCount,
                'counselors_count' => $counselorsCount,
                'admin_staff_count' => $adminStaffCount,
                'admin_team_total' => $vicePrincipalsCount + $counselorsCount + $adminStaffCount,
                'today_waitings_count' => $todayWaitingsCount,
                'records_total' => $recordsTotal,
                'ihsan' => [
                    'active_campaigns_count' => $activeCampaigns->count(),
                    'featured_title' => $activeCampaigns->first()?->title,
                    'total_raised' => $totalRaised,
                    'total_target' => $totalTarget,
                    'donations_count' => $donationsCount,
                    'progress_percent' => $progressPercent,
                ],
            ],
        ]);
    }
}
