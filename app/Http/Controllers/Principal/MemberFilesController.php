<?php

namespace App\Http\Controllers\Principal;

use App\Enums\MemberProfileCategory;
use App\Enums\TeacherInquiryDecision;
use App\Enums\TeacherInquiryStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AdminOperationalTask;
use App\Models\AdminTicket;
use App\Models\CounselingCase;
use App\Models\SchoolEarlyWarning;
use App\Models\SchoolExamSubmission;
use App\Models\SchoolFormRecord;
use App\Models\SchoolStaffLeave;
use App\Models\Student;
use App\Models\StudentHealthRecord;
use App\Models\StudentIntakeForm;
use App\Models\StudentVolunteerHour;
use App\Models\TeacherAbsenceInquiry;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MemberFilesController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Principal/MemberFiles');
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $category = MemberProfileCategory::tryFrom((string) $request->input('category', ''));
        $search = trim((string) $request->input('search', ''));

        $staffRoles = [
            UserRole::TEACHER->value,
            UserRole::VICE_PRINCIPAL->value,
            UserRole::COUNSELOR->value,
            UserRole::ADMIN_STAFF->value,
        ];

        $staffCountsRaw = User::query()
            ->where('school_id', $schoolId)
            ->whereIn('role', $staffRoles)
            ->selectRaw('role, COUNT(*) as total')
            ->groupBy('role')
            ->pluck('total', 'role');

        $studentsCount = Student::where('school_id', $schoolId)->count();

        $counts = [
            'all' => (int) $staffCountsRaw->sum() + $studentsCount,
            'teacher' => (int) ($staffCountsRaw[UserRole::TEACHER->value] ?? 0),
            'vice_principal' => (int) ($staffCountsRaw[UserRole::VICE_PRINCIPAL->value] ?? 0),
            'counselor' => (int) ($staffCountsRaw[UserRole::COUNSELOR->value] ?? 0),
            'admin_staff' => (int) ($staffCountsRaw[UserRole::ADMIN_STAFF->value] ?? 0),
            'student' => $studentsCount,
        ];

        $items = collect();

        if (! $category || $category !== MemberProfileCategory::STUDENT) {
            $rolesToFetch = $category ? [$category->value] : $staffRoles;

            $users = User::query()
                ->where('school_id', $schoolId)
                ->whereIn('role', $rolesToFetch)
                ->with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
                ->when($search !== '', function ($q) use ($search) {
                    $q->where(function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('national_id', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
                })
                ->orderBy('name')
                ->limit(150)
                ->get();

            foreach ($users as $u) {
                $roleVal = $u->role instanceof UserRole ? $u->role->value : (string) $u->role;
                $cat = MemberProfileCategory::tryFrom($roleVal) ?? MemberProfileCategory::TEACHER;
                $subtitle = match ($cat) {
                    MemberProfileCategory::TEACHER => $u->teacher?->subject ?: ($u->teacher?->specialty ?: 'معلم'),
                    MemberProfileCategory::VICE_PRINCIPAL => $u->vicePrincipal?->vp_track ?: 'وكيل مدرسة',
                    MemberProfileCategory::COUNSELOR => $u->counselor?->specialty ?: 'موجّه طلابي',
                    MemberProfileCategory::ADMIN_STAFF => $u->administrativeStaff?->job_title ?: 'مساعد إداري',
                    default => '',
                };

                $items->push([
                    'id' => $u->id,
                    'uid' => "{$cat->value}:{$u->id}",
                    'category' => $cat->value,
                    'category_label' => $cat->label(),
                    'name' => $u->name,
                    'subtitle' => $subtitle,
                    'national_id' => $u->national_id ?? '',
                    'phone' => $u->phone ?? '',
                    'email' => $u->email ?? '',
                ]);
            }
        }

        if (! $category || $category === MemberProfileCategory::STUDENT) {
            $students = Student::query()
                ->where('school_id', $schoolId)
                ->when($search !== '', function ($q) use ($search) {
                    $q->where(function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('national_id', 'like', "%{$search}%")
                            ->orWhere('parent_phone', 'like', "%{$search}%")
                            ->orWhere('grade', 'like', "%{$search}%");
                    });
                })
                ->orderBy('name')
                ->limit(150)
                ->get();

            foreach ($students as $st) {
                $items->push([
                    'id' => $st->id,
                    'uid' => "student:{$st->id}",
                    'category' => MemberProfileCategory::STUDENT->value,
                    'category_label' => MemberProfileCategory::STUDENT->label(),
                    'name' => $st->name,
                    'subtitle' => trim(implode(' - ', array_filter([$st->grade, $st->classroom]))) ?: 'طالب',
                    'national_id' => $st->national_id ?? '',
                    'phone' => $st->parent_phone ?? '',
                    'email' => '',
                ]);
            }
        }

        return response()->json([
            'members' => $items->values(),
            'counts' => $counts,
        ]);
    }

    public function show(Request $request, string $category, int $id): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $cat = MemberProfileCategory::tryFrom($category);
        if (! $cat) {
            abort(404, 'تصنيف الملف غير صالح.');
        }

        if ($cat === MemberProfileCategory::STUDENT) {
            $student = Student::where('school_id', $schoolId)->findOrFail($id);

            return response()->json([
                'profile' => $this->buildStudentDossier($student),
            ]);
        }

        $user = User::query()
            ->where('school_id', $schoolId)
            ->where('role', $cat->value)
            ->with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
            ->findOrFail($id);

        return response()->json([
            'profile' => match ($cat) {
                MemberProfileCategory::TEACHER => $this->buildTeacherDossier($user),
                MemberProfileCategory::VICE_PRINCIPAL => $this->buildVicePrincipalDossier($user),
                MemberProfileCategory::COUNSELOR => $this->buildCounselorDossier($user),
                MemberProfileCategory::ADMIN_STAFF => $this->buildAdminStaffDossier($user),
            },
        ]);
    }

    private function buildTeacherDossier(User $user): array
    {
        $schoolId = (int) $user->school_id;

        $timetable = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $user->id)
            ->with('classroom:id,name')
            ->orderBy('day_of_week')
            ->orderBy('period_number')
            ->get();

        $missedWaitings = WaitingAssignment::query()
            ->where('school_id', $schoolId)
            ->where('absent_teacher_id', $user->id)
            ->with(['classroom:id,name', 'substituteTeacher:id,name'])
            ->latest('waiting_date')
            ->limit(50)
            ->get();

        $coveredWaitings = WaitingAssignment::query()
            ->where('school_id', $schoolId)
            ->where('substitute_teacher_id', $user->id)
            ->with(['classroom:id,name', 'absentTeacher:id,name'])
            ->latest('waiting_date')
            ->limit(50)
            ->get();

        $inquiries = TeacherAbsenceInquiry::query()
            ->where('school_id', $schoolId)
            ->where('teacher_id', $user->id)
            ->with(['creator:id,name', 'principal:id,name'])
            ->latest('incident_date')
            ->limit(50)
            ->get();

        $leaves = SchoolStaffLeave::query()
            ->where('school_id', $schoolId)
            ->where('user_id', $user->id)
            ->latest('start_date')
            ->limit(30)
            ->get();

        $excusedCount = $inquiries->filter(fn (TeacherAbsenceInquiry $i) => ($i->principal_decision ?? $i->vp_decision) === TeacherInquiryDecision::ACCEPTED)->count();
        $unexcusedCount = $inquiries->filter(fn (TeacherAbsenceInquiry $i) => ($i->principal_decision ?? $i->vp_decision) === TeacherInquiryDecision::REJECTED)->count();
        $pendingCount = $inquiries->filter(fn (TeacherAbsenceInquiry $i) => $i->status !== TeacherInquiryStatus::APPROVED_BY_PRINCIPAL)->count();

        return [
            'id' => $user->id,
            'category' => MemberProfileCategory::TEACHER->value,
            'category_label' => MemberProfileCategory::TEACHER->label(),
            'basic' => [
                'name' => $user->name,
                'email' => $user->email ?? '',
                'national_id' => $user->national_id ?? '',
                'phone' => $user->phone ?? '',
                'subject' => $user->teacher?->subject ?? '',
                'specialty' => $user->teacher?->specialty ?? '',
                'rank_level' => $user->teacher?->rank_level ?? '',
                'weekly_quota' => (int) ($user->teacher?->weekly_quota ?? 24),
                'job_number' => $user->teacher?->job_number ?? '',
            ],
            'summary' => [
                'weekly_periods_count' => $timetable->count(),
                'missed_periods_count' => $missedWaitings->count(),
                'covered_periods_count' => $coveredWaitings->count(),
                'inquiries_total' => $inquiries->count(),
                'excused_count' => $excusedCount,
                'unexcused_count' => $unexcusedCount,
                'pending_inquiries_count' => $pendingCount,
                'leave_days_total' => (int) $leaves->sum('days_count'),
            ],
            'absence_inquiries' => $inquiries->map(fn (TeacherAbsenceInquiry $i) => [
                'id' => $i->id,
                'inquiry_number' => $i->inquiry_number,
                'inquiry_type_label' => $i->inquiry_type->label(),
                'incident_date' => $i->incident_date?->format('Y-m-d') ?? '',
                'period_number' => $i->period_number,
                'subject_name' => $i->subject_name ?? '',
                'status' => $i->status->value,
                'status_label' => $i->status->label(),
                'teacher_excuse' => $i->teacher_excuse ?? '',
                'vp_decision_label' => $i->vp_decision?->label() ?? '',
                'principal_decision_label' => $i->principal_decision?->label() ?? '',
                'principal_notes' => $i->principal_notes ?? '',
            ])->values(),
            'missed_periods' => $missedWaitings->map(fn (WaitingAssignment $w) => [
                'id' => $w->id,
                'waiting_date' => $w->waiting_date?->format('Y-m-d') ?? '',
                'period_number' => $w->period_number,
                'classroom_name' => $w->classroom?->name ?? '',
                'subject' => $w->subject ?? '',
                'substitute_teacher_name' => $w->substituteTeacher?->name ?? '—',
                'notes' => $w->notes ?? '',
            ])->values(),
            'covered_periods' => $coveredWaitings->map(fn (WaitingAssignment $w) => [
                'id' => $w->id,
                'waiting_date' => $w->waiting_date?->format('Y-m-d') ?? '',
                'period_number' => $w->period_number,
                'classroom_name' => $w->classroom?->name ?? '',
                'subject' => $w->subject ?? '',
                'absent_teacher_name' => $w->absentTeacher?->name ?? '—',
            ])->values(),
            'leaves' => $leaves->map(fn (SchoolStaffLeave $l) => [
                'id' => $l->id,
                'leave_type_label' => $l->leave_type?->label() ?? (string) $l->leave_type,
                'start_date' => $l->start_date?->format('Y-m-d') ?? '',
                'end_date' => $l->end_date?->format('Y-m-d') ?? '',
                'days_count' => $l->days_count,
                'status_label' => $l->status?->label() ?? (string) $l->status,
                'notes' => $l->notes ?? '',
            ])->values(),
            'timetable_count' => $timetable->count(),
        ];
    }

    private function buildVicePrincipalDossier(User $user): array
    {
        $schoolId = (int) $user->school_id;
        $submittedForms = SchoolFormRecord::where('school_id', $schoolId)->where('submitted_by', $user->id)->count();
        $issuedInquiries = TeacherAbsenceInquiry::where('school_id', $schoolId)->where('created_by', $user->id)->count();
        $leaves = SchoolStaffLeave::where('school_id', $schoolId)->where('user_id', $user->id)->latest('start_date')->limit(20)->get();

        return [
            'id' => $user->id,
            'category' => MemberProfileCategory::VICE_PRINCIPAL->value,
            'category_label' => MemberProfileCategory::VICE_PRINCIPAL->label(),
            'basic' => [
                'name' => $user->name,
                'email' => $user->email ?? '',
                'national_id' => $user->national_id ?? '',
                'phone' => $user->phone ?? '',
                'vp_track' => $user->vicePrincipal?->vp_track ?? 'وكيل عام',
            ],
            'summary' => [
                'submitted_forms_count' => $submittedForms,
                'issued_inquiries_count' => $issuedInquiries,
                'leave_days_total' => (int) $leaves->sum('days_count'),
            ],
            'leaves' => $leaves->map(fn (SchoolStaffLeave $l) => [
                'id' => $l->id,
                'leave_type_label' => $l->leave_type?->label() ?? (string) $l->leave_type,
                'start_date' => $l->start_date?->format('Y-m-d') ?? '',
                'end_date' => $l->end_date?->format('Y-m-d') ?? '',
                'days_count' => $l->days_count,
                'status_label' => $l->status?->label() ?? (string) $l->status,
            ])->values(),
        ];
    }

    private function buildCounselorDossier(User $user): array
    {
        $schoolId = (int) $user->school_id;
        $casesCount = CounselingCase::where('school_id', $schoolId)->where('counselor_user_id', $user->id)->count();
        $intakeCount = StudentIntakeForm::where('school_id', $schoolId)->count();
        $submittedForms = SchoolFormRecord::where('school_id', $schoolId)->where('submitted_by', $user->id)->count();
        $leaves = SchoolStaffLeave::where('school_id', $schoolId)->where('user_id', $user->id)->latest('start_date')->limit(20)->get();

        return [
            'id' => $user->id,
            'category' => MemberProfileCategory::COUNSELOR->value,
            'category_label' => MemberProfileCategory::COUNSELOR->label(),
            'basic' => [
                'name' => $user->name,
                'email' => $user->email ?? '',
                'national_id' => $user->national_id ?? '',
                'phone' => $user->phone ?? '',
                'specialty' => $user->counselor?->specialty ?? 'التوجيه الطلابي',
                'assigned_grades' => $user->counselor?->assigned_grades ?? '',
            ],
            'summary' => [
                'cases_count' => $casesCount,
                'intake_forms_count' => $intakeCount,
                'submitted_forms_count' => $submittedForms,
                'leave_days_total' => (int) $leaves->sum('days_count'),
            ],
            'leaves' => $leaves->map(fn (SchoolStaffLeave $l) => [
                'id' => $l->id,
                'leave_type_label' => $l->leave_type?->label() ?? (string) $l->leave_type,
                'start_date' => $l->start_date?->format('Y-m-d') ?? '',
                'end_date' => $l->end_date?->format('Y-m-d') ?? '',
                'days_count' => $l->days_count,
                'status_label' => $l->status?->label() ?? (string) $l->status,
            ])->values(),
        ];
    }

    private function buildAdminStaffDossier(User $user): array
    {
        $schoolId = (int) $user->school_id;
        $ticketsCount = AdminTicket::where('school_id', $schoolId)->where('created_by', $user->id)->count();
        $tasksCount = AdminOperationalTask::where('school_id', $schoolId)->where('created_by', $user->id)->count();
        $submittedForms = SchoolFormRecord::where('school_id', $schoolId)->where('submitted_by', $user->id)->count();
        $leaves = SchoolStaffLeave::where('school_id', $schoolId)->where('user_id', $user->id)->latest('start_date')->limit(20)->get();

        return [
            'id' => $user->id,
            'category' => MemberProfileCategory::ADMIN_STAFF->value,
            'category_label' => MemberProfileCategory::ADMIN_STAFF->label(),
            'basic' => [
                'name' => $user->name,
                'email' => $user->email ?? '',
                'national_id' => $user->national_id ?? '',
                'phone' => $user->phone ?? '',
                'job_title' => $user->administrativeStaff?->job_title ?? 'مساعد إداري',
                'department' => $user->administrativeStaff?->department ?? '',
            ],
            'summary' => [
                'tickets_count' => $ticketsCount,
                'tasks_count' => $tasksCount,
                'submitted_forms_count' => $submittedForms,
                'leave_days_total' => (int) $leaves->sum('days_count'),
            ],
            'leaves' => $leaves->map(fn (SchoolStaffLeave $l) => [
                'id' => $l->id,
                'leave_type_label' => $l->leave_type?->label() ?? (string) $l->leave_type,
                'start_date' => $l->start_date?->format('Y-m-d') ?? '',
                'end_date' => $l->end_date?->format('Y-m-d') ?? '',
                'days_count' => $l->days_count,
                'status_label' => $l->status?->label() ?? (string) $l->status,
            ])->values(),
        ];
    }

    private function buildStudentDossier(Student $student): array
    {
        $schoolId = (int) $student->school_id;
        $volunteerHours = (float) StudentVolunteerHour::where('school_id', $schoolId)->where('student_id', $student->id)->sum('hours');
        $warningsCount = SchoolEarlyWarning::where('school_id', $schoolId)->where('student_id', $student->id)->count();
        $examsCount = SchoolExamSubmission::where('school_id', $schoolId)->where('student_id', $student->id)->count();
        $healthCount = StudentHealthRecord::where('school_id', $schoolId)->where('student_id', $student->id)->count();

        return [
            'id' => $student->id,
            'category' => MemberProfileCategory::STUDENT->value,
            'category_label' => MemberProfileCategory::STUDENT->label(),
            'basic' => [
                'name' => $student->name,
                'national_id' => $student->national_id ?? '',
                'grade' => $student->grade ?? '',
                'classroom' => $student->classroom ?? '',
                'academic_year' => $student->academic_year ?? '',
                'parent_phone' => $student->parent_phone ?? '',
                'guardian_name' => $student->guardian_name ?? '',
                'health_status' => $student->health_status ?? '',
                'chronic_diseases' => $student->chronic_diseases ?? '',
                'transport_type' => $student->transport_type ?? '',
            ],
            'summary' => [
                'volunteer_hours' => $volunteerHours,
                'warnings_count' => $warningsCount,
                'exams_count' => $examsCount,
                'health_records_count' => $healthCount,
            ],
        ];
    }
}
