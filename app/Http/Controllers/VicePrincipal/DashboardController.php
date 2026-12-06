<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Http\Controllers\Controller;
use App\Models\SchoolClassroom;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use App\Services\FawazCalendarSyncService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly FawazCalendarSyncService $calendarSync)
    {
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;
        $schoolId = $school?->id;
        $track = $user->vicePrincipal?->vp_track ?? VpTrack::GENERAL;

        $roleCounts = $schoolId
            ? User::query()
                ->selectRaw('role, COUNT(*) as cnt')
                ->where('school_id', $schoolId)
                ->groupBy('role')
                ->pluck('cnt', 'role')
            : collect();

        $statusCounts = $schoolId
            ? SchoolFormRecord::query()
                ->where('school_id', $schoolId)
                ->selectRaw('status, COUNT(*) as cnt')
                ->groupBy('status')
                ->pluck('cnt', 'status')
            : collect();

        $countStatuses = function (array $statuses) use ($statusCounts): int {
            $total = 0;

            foreach ($statuses as $status) {
                $total += (int) ($statusCounts[$status->value] ?? 0);
            }

            return $total;
        };

        return Inertia::render('VicePrincipal/Dashboard', [
            'track' => [
                'key' => $track->value,
                'label' => $track->label(),
                'title' => $track->title(),
            ],
            'stats' => [
                'students_count' => $schoolId ? Student::where('school_id', $schoolId)->count() : 0,
                'classrooms_count' => $schoolId ? SchoolClassroom::where('school_id', $schoolId)->count() : 0,
                'teachers_count' => (int) ($roleCounts[UserRole::TEACHER->value] ?? 0),
                'timetable_entries_count' => $schoolId ? TimetableEntry::where('school_id', $schoolId)->count() : 0,
                'today_waitings_count' => $schoolId
                    ? WaitingAssignment::where('school_id', $schoolId)->whereDate('waiting_date', now()->toDateString())->count()
                    : 0,
                'in_progress_count' => $countStatuses([SchoolFormStatus::DRAFT, SchoolFormStatus::IN_PROGRESS]),
                'pending_approval_count' => $countStatuses([SchoolFormStatus::PENDING_APPROVAL]),
                'returned_count' => $countStatuses([SchoolFormStatus::RETURNED]),
                'approved_count' => $countStatuses([SchoolFormStatus::ISSUED]),
                'archived_count' => $countStatuses([SchoolFormStatus::CLOSED_OR_ARCHIVED]),
                'referred_count' => $countStatuses([SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT]),
                'my_records_count' => $schoolId
                    ? SchoolFormRecord::where('school_id', $schoolId)->where('created_by', $user->id)->count()
                    : 0,
            ],
            'calendar' => $school ? $this->calendarSync->buildSummaryForSchool($school) : null,
            'shortcuts' => $this->shortcuts($schoolId, $track),
        ]);
    }

    /**
     * The forms this vice principal opens most, topped up with the core forms of their track.
     *
     * @return array<int, array{form_key: string, title: string, count: int, is_used: bool}>
     */
    private function shortcuts(?int $schoolId, VpTrack $track): array
    {
        $used = $schoolId
            ? SchoolFormRecord::query()
                ->where('school_id', $schoolId)
                ->whereNotNull('form_key')
                ->selectRaw('form_key, COUNT(*) as cnt')
                ->groupBy('form_key')
                ->orderByDesc('cnt')
                ->limit(4)
                ->pluck('cnt', 'form_key')
            : collect();

        $shortcuts = [];

        foreach ($used as $formKey => $count) {
            $key = SchoolFormKey::tryFrom((string) $formKey);

            if (! $key) {
                continue;
            }

            $shortcuts[] = [
                'form_key' => $key->value,
                'title' => $key->label(),
                'count' => (int) $count,
                'is_used' => true,
            ];
        }

        foreach ($this->defaultFormsFor($track) as $key) {
            if (count($shortcuts) >= 4) {
                break;
            }

            if (in_array($key->value, array_column($shortcuts, 'form_key'), true)) {
                continue;
            }

            $shortcuts[] = [
                'form_key' => $key->value,
                'title' => $key->label(),
                'count' => 0,
                'is_used' => false,
            ];
        }

        return $shortcuts;
    }

    /**
     * @return array<int, SchoolFormKey>
     */
    private function defaultFormsFor(VpTrack $track): array
    {
        return match ($track) {
            VpTrack::EDUCATIONAL => [
                SchoolFormKey::FORM_02_CLASSROOM_VISIT,
                SchoolFormKey::FORM_25_TIMETABLE_QUOTAS,
                SchoolFormKey::FORM_26_EXAMS_CONTROL_COMMITTEE,
                SchoolFormKey::FORM_38_WEEKLY_WAITING_SCHEDULE,
            ],
            VpTrack::SCHOOL_AFFAIRS => [
                SchoolFormKey::FORM_21_DAILY_DUTY_BOOKS,
                SchoolFormKey::FORM_33_DAILY_SUPERVISION_LOG,
                SchoolFormKey::FORM_22_CUSTODY_HANDOVER,
                SchoolFormKey::FORM_41_OFFICIAL_LETTER_DRAFT,
            ],
            VpTrack::STUDENT_AFFAIRS => [
                SchoolFormKey::FORM_04_BEHAVIOR_ATTENDANCE,
                SchoolFormKey::FORM_45_DAILY_ABSENCE_TARDINESS,
                SchoolFormKey::FORM_05_CASE_STUDY_INTERVENTION,
                SchoolFormKey::FORM_49_AWARDS_EXCELLENCE,
            ],
            VpTrack::GENERAL => [
                SchoolFormKey::FORM_03_OPERATIONAL_READINESS,
                SchoolFormKey::FORM_24_OPERATIONAL_PLAN_MATRIX,
                SchoolFormKey::FORM_16_COUNCIL_MEETING_MINUTES,
                SchoolFormKey::FORM_17_SELF_EVALUATION_INDICATORS,
            ],
        };
    }
}
