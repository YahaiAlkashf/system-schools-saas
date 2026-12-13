<?php

namespace App\Http\Controllers\AdminStaff;

use App\Enums\AdminOperationalTaskStatus;
use App\Enums\AdminTicketStatus;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AdminOperationalTask;
use App\Models\AdminTicket;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Services\FawazCalendarSyncService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly FawazCalendarSyncService $calendarService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;
        $schoolId = $user->school_id;

        $totalStaff = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->count();

        $totalStudents = Student::where('school_id', $schoolId)->count();

        $recordsQuery = SchoolFormRecord::query()
            ->where('school_id', $schoolId)
            ->where(function ($q) use ($user) {
                $q->where('created_by', $user->id)
                    ->orWhere('submitted_by', $user->id);
            });

        $pendingApprovals = (clone $recordsQuery)
            ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
            ->count();
        $returnedApprovals = (clone $recordsQuery)
            ->where('status', SchoolFormStatus::RETURNED->value)
            ->count();
        $issuedRecords = (clone $recordsQuery)
            ->where('status', SchoolFormStatus::ISSUED->value)
            ->count();

        $recentRecords = (clone $recordsQuery)
            ->latest('updated_at')
            ->limit(6)
            ->get()
            ->map(fn (SchoolFormRecord $rec) => [
                'id' => $rec->id,
                'form_code' => $rec->form_code,
                'title' => $rec->title,
                'subject_name' => $rec->subject_name ?? '',
                'status' => $rec->status->value,
                'status_label' => $rec->status->label(),
                'review_notes' => $rec->review_notes ?? '',
                'updated_at' => $rec->updated_at?->format('Y-m-d'),
            ]);

        $calendarSummary = $school ? $this->calendarService->buildSummaryForSchool($school) : null;

        $openTicketsCount = AdminTicket::where('school_id', $schoolId)
            ->where('status', '!=', AdminTicketStatus::CLOSED->value)
            ->count();

        $totalPlanTasks = AdminOperationalTask::where('school_id', $schoolId)->count();
        $completedPlanTasks = AdminOperationalTask::where('school_id', $schoolId)
            ->where('status', AdminOperationalTaskStatus::COMPLETED->value)
            ->count();
        $planCompletionRate = $totalPlanTasks > 0 ? (int) round(($completedPlanTasks / $totalPlanTasks) * 100) : 0;

        return Inertia::render('AdminStaff/Dashboard', [
            'stats' => [
                'total_staff' => $totalStaff,
                'total_students' => $totalStudents,
                'open_tickets_count' => $openTicketsCount,
                'plan_completion_rate' => $planCompletionRate,
                'pending_approvals' => $pendingApprovals,
                'returned_approvals' => $returnedApprovals,
                'issued_records' => $issuedRecords,
                'has_signature' => ! empty($user->signature_data),
            ],
            'recentRecords' => $recentRecords,
            'calendarSummary' => $calendarSummary,
        ]);
    }
}
