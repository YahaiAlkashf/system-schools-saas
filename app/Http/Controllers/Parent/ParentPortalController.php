<?php

namespace App\Http\Controllers\Parent;

use App\Enums\ParentLeaveRequestStatus;
use App\Enums\ParentMessageStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Parent\StoreLeaveRequest;
use App\Http\Requests\Parent\StoreParentMessageRequest;
use App\Models\ParentLeaveRequest;
use App\Models\ParentSchoolMessage;
use App\Models\ParentStudentLink;
use App\Models\Student;
use App\Models\StudentAttendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class ParentPortalController extends Controller
{
    /**
     * Resolve linked students for the authenticated parent (via ParentStudentLink or matching guardian phone/email).
     *
     * @return \Illuminate\Support\Collection<int, Student>
     */
    private function linkedStudents(Request $request)
    {
        $user = $request->user();
        $schoolId = $user->school_id;

        $linkedIds = ParentStudentLink::query()
            ->where('school_id', $schoolId)
            ->where('parent_user_id', $user->id)
            ->pluck('student_id');

        $query = Student::query()->where('school_id', $schoolId);

        if ($linkedIds->isNotEmpty()) {
            $query->whereIn('id', $linkedIds);
        } elseif (! empty($user->phone)) {
            $query->where('parent_phone', $user->phone);
        } else {
            return collect();
        }

        return $query->orderBy('name')->get();
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;
        $students = $this->linkedStudents($request);
        $studentIds = $students->pluck('id');

        $hasAttendanceTable = Schema::hasTable('student_attendances');

        $children = $students->map(function (Student $student) use ($hasAttendanceTable) {
            $absentCount = 0;
            $lateCount = 0;

            if ($hasAttendanceTable) {
                $absentCount = StudentAttendance::where('student_id', $student->id)
                    ->where('status', 'absent')
                    ->count();
                $lateCount = StudentAttendance::where('student_id', $student->id)
                    ->where('status', 'late')
                    ->count();
            }

            return [
                'id' => $student->id,
                'name' => $student->name,
                'national_id' => $student->national_id ?? '',
                'grade' => $student->grade ?? '',
                'classroom' => $student->classroom ?? '',
                'behavior_score' => $student->behavior_score ?? 100,
                'absent_count' => $absentCount,
                'late_count' => $lateCount,
            ];
        })->values()->all();

        $leaveRequests = ParentLeaveRequest::query()
            ->with('student:id,name')
            ->where('school_id', $user->school_id)
            ->where('parent_user_id', $user->id)
            ->latest('id')
            ->limit(30)
            ->get()
            ->map(fn (ParentLeaveRequest $r) => [
                'id' => $r->id,
                'student_id' => $r->student_id,
                'student_name' => $r->student?->name ?? '',
                'leave_date' => $r->leave_date?->toDateString(),
                'pickup_time' => $r->pickup_time ?? '',
                'reason' => $r->reason,
                'status' => $r->status->value,
                'status_label' => $r->status->label(),
                'review_notes' => $r->review_notes ?? '',
            ])
            ->values()
            ->all();

        $messages = ParentSchoolMessage::query()
            ->with('student:id,name')
            ->where('school_id', $user->school_id)
            ->where('parent_user_id', $user->id)
            ->latest('id')
            ->limit(30)
            ->get()
            ->map(fn (ParentSchoolMessage $m) => [
                'id' => $m->id,
                'student_name' => $m->student?->name ?? 'عام',
                'subject' => $m->subject,
                'body' => $m->body,
                'reply_body' => $m->reply_body ?? '',
                'replied_at' => $m->replied_at?->format('Y-m-d H:i'),
                'status' => $m->status->value,
                'status_label' => $m->status->label(),
                'created_at' => $m->created_at?->format('Y-m-d H:i'),
            ])
            ->values()
            ->all();

        return Inertia::render('Parent/Dashboard', [
            'schoolName' => $school?->name ?? '',
            'parentName' => $user->name,
            'children' => $children,
            'leaveRequests' => $leaveRequests,
            'messages' => $messages,
            'stats' => [
                'children_count' => $studentIds->count(),
                'pending_leaves' => collect($leaveRequests)->where('status', ParentLeaveRequestStatus::PENDING->value)->count(),
                'open_messages' => collect($messages)->where('status', ParentMessageStatus::OPEN->value)->count(),
            ],
        ]);
    }

    public function storeLeaveRequest(StoreLeaveRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $allowedIds = $this->linkedStudents($request)->pluck('id');
        if (! $allowedIds->contains((int) $v['student_id'])) {
            abort(403, 'هذا الطالب غير مرتبط بحساب ولي الأمر.');
        }

        $record = ParentLeaveRequest::create([
            'school_id' => $user->school_id,
            'parent_user_id' => $user->id,
            'student_id' => (int) $v['student_id'],
            'leave_date' => $v['leave_date'],
            'pickup_time' => $v['pickup_time'] ?? null,
            'reason' => trim($v['reason']),
            'status' => ParentLeaveRequestStatus::PENDING,
        ])->load('student:id,name');

        return response()->json([
            'message' => 'تم إرسال طلب الاستئذان إلى إدارة المدرسة بنجاح.',
            'leave_request' => [
                'id' => $record->id,
                'student_id' => $record->student_id,
                'student_name' => $record->student?->name ?? '',
                'leave_date' => $record->leave_date?->toDateString(),
                'pickup_time' => $record->pickup_time ?? '',
                'reason' => $record->reason,
                'status' => $record->status->value,
                'status_label' => $record->status->label(),
            ],
        ], 201);
    }

    public function storeMessage(StoreParentMessageRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        if (! empty($v['student_id'])) {
            $allowedIds = $this->linkedStudents($request)->pluck('id');
            if (! $allowedIds->contains((int) $v['student_id'])) {
                abort(403, 'هذا الطالب غير مرتبط بحساب ولي الأمر.');
            }
        }

        $msg = ParentSchoolMessage::create([
            'school_id' => $user->school_id,
            'parent_user_id' => $user->id,
            'student_id' => ! empty($v['student_id']) ? (int) $v['student_id'] : null,
            'subject' => trim($v['subject']),
            'body' => trim($v['body']),
            'status' => ParentMessageStatus::OPEN,
        ])->load('student:id,name');

        return response()->json([
            'message' => 'تم إرسال رسالتك إلى إدارة المدرسة بنجاح.',
            'item' => [
                'id' => $msg->id,
                'student_name' => $msg->student?->name ?? 'عام',
                'subject' => $msg->subject,
                'body' => $msg->body,
                'status' => $msg->status->value,
                'status_label' => $msg->status->label(),
                'created_at' => $msg->created_at?->format('Y-m-d H:i'),
            ],
        ], 201);
    }
}
