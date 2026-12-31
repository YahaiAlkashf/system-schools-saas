<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ClassroomVisitObserverRole;
use App\Enums\ComplianceSlaStatus;
use App\Enums\IhsanCampaignStatus;
use App\Enums\SchoolFormStatus;
use App\Enums\SchoolToolkitKey;
use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AssignmentRecord;
use App\Models\Circular;
use App\Models\ClassroomVisit;
use App\Models\IhsanCampaign;
use App\Models\IhsanDonation;
use App\Models\SchoolBagRecord;
use App\Models\SchoolClassroom;
use App\Models\SchoolEtecIndicator;
use App\Models\SchoolFormRecord;
use App\Models\SchoolToolkitSetting;
use App\Models\SchoolVisitorLog;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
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
        $guardsCount = (int) ($roleCounts[UserRole::GUARD->value] ?? 0);

        // 12-Staff-Type Distribution
        $staffTypeCounts = User::query()
            ->selectRaw('staff_type_code, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->whereNotNull('staff_type_code')
            ->groupBy('staff_type_code')
            ->pluck('cnt', 'staff_type_code');

        $staffDistribution = collect(StaffTypeCode::cases())->map(fn (StaffTypeCode $code) => [
            'code' => $code->value,
            'label' => $code->label(),
            'count' => (int) ($staffTypeCounts[$code->value] ?? 0),
        ])->values()->all();

        $studentsCount = Student::where('school_id', $schoolId)->count();
        $classroomsCount = SchoolClassroom::where('school_id', $schoolId)->count();
        $timetableEntriesCount = TimetableEntry::where('school_id', $schoolId)->count();
        $todayWaitingsCount = WaitingAssignment::where('school_id', $schoolId)
            ->whereDate('waiting_date', now()->toDateString())
            ->count();

        $bagRecordsCount = Schema::hasTable('school_bag_records')
            ? SchoolBagRecord::where('school_id', $schoolId)->count()
            : 0;

        $recordsTotal = SchoolFormRecord::where('school_id', $schoolId)->count()
            + AssignmentRecord::where('school_id', $schoolId)->count()
            + Circular::where('school_id', $schoolId)->count()
            + $bagRecordsCount;

        // Toolkits & Excellence readiness
        $totalToolkits = count(SchoolToolkitKey::cases());
        $enabledToolkits = Schema::hasTable('school_toolkit_settings')
            ? SchoolToolkitSetting::where('school_id', $schoolId)->where('is_enabled', true)->count()
            : $totalToolkits;
        if ($enabledToolkits === 0) {
            $enabledToolkits = $totalToolkits;
        }

        $etecIndicators = SchoolEtecIndicator::where('school_id', $schoolId)->get(['id', 'score_pct']);
        $avgComplianceScore = $etecIndicators->count() > 0
            ? (int) round($etecIndicators->avg('score_pct'))
            : 0;

        $overdueIndicatorsCount = 0;
        if (Schema::hasColumn('school_etec_indicators', 'sla_status')) {
            $overdueIndicatorsCount = SchoolEtecIndicator::where('school_id', $schoolId)
                ->whereIn('sla_status', [ComplianceSlaStatus::OVERDUE->value, ComplianceSlaStatus::ESCALATED->value])
                ->count();
        }

        $todayVisitorsCount = Schema::hasTable('school_visitor_logs')
            ? SchoolVisitorLog::where('school_id', $schoolId)->whereDate('checked_in_at', now()->toDateString())->count()
            : 0;

        $pendingApprovalsCount = SchoolFormRecord::where('school_id', $schoolId)
            ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
            ->count();

        $studentsByGrade = Student::query()
            ->selectRaw('COALESCE(grade, "غير محدد") as grade_label, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->groupBy('grade_label')
            ->orderByDesc('cnt')
            ->limit(6)
            ->get()
            ->map(fn ($r) => ['label' => (string) $r->grade_label, 'count' => (int) $r->cnt])
            ->values()
            ->all();

        $visitsPrincipalCount = Schema::hasTable('classroom_visits')
            ? ClassroomVisit::where('school_id', $schoolId)->where('observer_role', ClassroomVisitObserverRole::PRINCIPAL->value)->count()
            : 0;
        $visitsVpCount = Schema::hasTable('classroom_visits')
            ? ClassroomVisit::where('school_id', $schoolId)->where('observer_role', ClassroomVisitObserverRole::VICE_PRINCIPAL->value)->count()
            : 0;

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
                'guards_count' => $guardsCount,
                'admin_team_total' => $vicePrincipalsCount + $counselorsCount + $adminStaffCount + $guardsCount,
                'today_waitings_count' => $todayWaitingsCount,
                'records_total' => $recordsTotal,
                'staff_distribution' => $staffDistribution,
                'toolkits_readiness' => [
                    'enabled_toolkits' => $enabledToolkits,
                    'total_toolkits' => $totalToolkits,
                    'bag_records_count' => $bagRecordsCount,
                    'etec_indicators_count' => $etecIndicators->count(),
                    'avg_compliance_score' => $avgComplianceScore,
                ],
                'executive_alerts' => [
                    'pending_approvals_count' => $pendingApprovalsCount,
                    'today_waitings_count' => $todayWaitingsCount,
                    'today_visitors_count' => $todayVisitorsCount,
                    'overdue_sla_count' => $overdueIndicatorsCount,
                ],
                'charts' => [
                    'students_by_grade' => $studentsByGrade,
                    'visits_comparison' => [
                        'principal' => $visitsPrincipalCount,
                        'vice_principal' => $visitsVpCount,
                    ],
                ],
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
