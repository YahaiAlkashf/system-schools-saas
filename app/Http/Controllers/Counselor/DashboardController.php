<?php

namespace App\Http\Controllers\Counselor;

use App\Enums\SchoolFormStatus;
use App\Http\Controllers\Controller;
use App\Models\CounselingCase;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\StudentIntakeForm;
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

        $totalStudents = Student::where('school_id', $schoolId)->count();
        $healthAlertsCount = Student::where('school_id', $schoolId)
            ->whereNotNull('health_status')
            ->where('health_status', '!=', '')
            ->whereNotIn('health_status', ['سليم', 'جيدة', 'طبيعي', 'سليم ولله الحمد'])
            ->count();

        $counselorRecordsQuery = SchoolFormRecord::query()
            ->where('school_id', $schoolId)
            ->where(function ($q) use ($user) {
                $q->where('created_by', $user->id)
                    ->orWhere('submitted_by', $user->id);
            });

        $pendingCount = (clone $counselorRecordsQuery)
            ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
            ->count();
        $returnedCount = (clone $counselorRecordsQuery)
            ->where('status', SchoolFormStatus::RETURNED->value)
            ->count();
        $issuedCount = (clone $counselorRecordsQuery)
            ->where('status', SchoolFormStatus::ISSUED->value)
            ->count();

        $recentRecords = (clone $counselorRecordsQuery)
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

        $healthAlertStudents = Student::where('school_id', $schoolId)
            ->whereNotNull('health_status')
            ->where('health_status', '!=', '')
            ->whereNotIn('health_status', ['سليم', 'جيدة', 'طبيعي', 'سليم ولله الحمد'])
            ->orderBy('name')
            ->limit(6)
            ->get(['id', 'name', 'grade', 'classroom', 'health_status', 'emergency_phone', 'parent_phone']);

        $calendarSummary = $school ? $this->calendarService->buildSummaryForSchool($school) : null;

        $openCasesCount = CounselingCase::where('school_id', $schoolId)
            ->where('status', '!=', CounselingCase::STATUS_CLOSED)
            ->count();
        $pendingIntakesCount = StudentIntakeForm::where('school_id', $schoolId)
            ->where('status', StudentIntakeForm::STATUS_SUBMITTED)
            ->count();

        return Inertia::render('Counselor/Dashboard', [
            'stats' => [
                'total_students' => $totalStudents,
                'health_alerts_count' => $healthAlertsCount,
                'open_cases_count' => $openCasesCount,
                'pending_intakes_count' => $pendingIntakesCount,
                'pending_approvals' => $pendingCount,
                'returned_approvals' => $returnedCount,
                'issued_records' => $issuedCount,
                'has_signature' => ! empty($user->signature_data),
            ],
            'recentRecords' => $recentRecords,
            'healthAlertStudents' => $healthAlertStudents,
            'calendarSummary' => $calendarSummary,
        ]);
    }
}
