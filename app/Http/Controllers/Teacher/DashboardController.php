<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\StaffTypeCode;
use App\Http\Controllers\Controller;
use App\Models\SchoolBagRecord;
use App\Models\TimetableEntry;
use App\Models\WaitingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user()->loadMissing(['school', 'teacher']);
        $schoolId = (int) $user->school_id;
        $staffType = $user->staff_type_code instanceof StaffTypeCode ? $user->staff_type_code : StaffTypeCode::T;
        $toolkit = $staffType->defaultToolkitKey();

        $weeklyEntries = TimetableEntry::with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $user->id)
            ->orderBy('day_of_week')
            ->orderBy('period_number')
            ->get();

        $waitingAssignments = WaitingAssignment::with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('substitute_teacher_id', $user->id)
            ->latest('assignment_date')
            ->limit(10)
            ->get()
            ->map(fn (WaitingAssignment $w) => [
                'id' => $w->id,
                'date' => $w->assignment_date?->toDateString() ?? '',
                'period_number' => $w->period_number,
                'classroom' => $w->classroom?->name ?? '—',
                'subject' => $w->subject ?? 'حصة انتظار',
            ]);

        $myBagRecordsCount = SchoolBagRecord::where('school_id', $schoolId)
            ->where('created_by', $user->id)
            ->count();

        return Inertia::render('Teacher/Dashboard', [
            'schoolName' => $user->school?->name ?? '',
            'profile' => [
                'name' => $user->name,
                'unified_staff_number' => $user->unified_staff_number ?? '—',
                'staff_type_code' => $staffType->value,
                'staff_type_label' => $staffType->label(),
                'subject' => $user->teacher?->subject ?? '',
                'weekly_quota' => (int) ($user->teacher?->weekly_quota ?? 24),
                'specialist_toolkit_code' => $toolkit->officialCode(),
                'specialist_toolkit_label' => $toolkit->label(),
            ],
            'stats' => [
                'weekly_lessons' => $weeklyEntries->count(),
                'waiting_count' => $waitingAssignments->count(),
                'bag_records_count' => $myBagRecordsCount,
                'has_signature' => ! empty($user->signature_data),
            ],
            'schedule' => $weeklyEntries->map(fn (TimetableEntry $e) => [
                'id' => $e->id,
                'day_of_week' => $e->day_of_week,
                'period_number' => $e->period_number,
                'subject' => $e->subject,
                'classroom' => $e->classroom?->name ?? '—',
                'room' => $e->room ?? '',
            ])->values(),
            'waitingAssignments' => $waitingAssignments->values(),
        ]);
    }
}
