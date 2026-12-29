<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\TimetableEntry;
use App\Models\WaitingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = (int) $user->school_id;

        $entries = TimetableEntry::with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $user->id)
            ->orderBy('day_of_week')
            ->orderBy('period_number')
            ->get()
            ->map(fn (TimetableEntry $e) => [
                'id' => $e->id,
                'day_of_week' => $e->day_of_week,
                'period_number' => $e->period_number,
                'subject' => $e->subject,
                'classroom' => $e->classroom?->name ?? '—',
                'room' => $e->room ?? '',
            ]);

        $waiting = WaitingAssignment::with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('substitute_teacher_id', $user->id)
            ->latest('assignment_date')
            ->limit(25)
            ->get()
            ->map(fn (WaitingAssignment $w) => [
                'id' => $w->id,
                'date' => $w->assignment_date?->toDateString() ?? '',
                'period_number' => $w->period_number,
                'classroom' => $w->classroom?->name ?? '—',
                'subject' => $w->subject ?? 'حصة انتظار',
            ]);

        return Inertia::render('Teacher/Timetable', [
            'schoolName' => $user->school?->name ?? '',
            'entries' => $entries->values(),
            'waiting' => $waiting->values(),
        ]);
    }
}
