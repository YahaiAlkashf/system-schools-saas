<?php

namespace App\Http\Controllers\Principal;

use App\Enums\MeetingRoomStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreMeetingSessionRequest;
use App\Http\Requests\Principal\UpdateMeetingSessionRequest;
use App\Models\SchoolMeetingSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MeetingRoomController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/MeetingsRoom', [
            'schoolName' => $request->user()->school?->name ?? '',
            'statuses' => collect(MeetingRoomStatus::cases())->map(fn (MeetingRoomStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $base = SchoolMeetingSession::where('school_id', $schoolId);
        $all = (clone $base)->get();

        $stats = [
            'total_meetings' => $all->count(),
            'scheduled' => $all->where('status', MeetingRoomStatus::SCHEDULED)->count(),
            'in_progress' => $all->where('status', MeetingRoomStatus::IN_PROGRESS)->count(),
            'completed' => $all->where('status', MeetingRoomStatus::COMPLETED)->count(),
        ];

        $query = clone $base;
        if ($status = MeetingRoomStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        $meetings = $query->latest('meeting_date')->latest('id')->get()->map(fn (SchoolMeetingSession $m) => [
            'id' => $m->id,
            'title' => $m->title,
            'committee_name' => $m->committee_name ?? '',
            'meeting_date' => $m->meeting_date?->toDateString(),
            'start_time' => $m->start_time ?? '',
            'meeting_link' => $m->meeting_link ?? '',
            'chairperson_name' => $m->chairperson_name ?? '',
            'status' => $m->status->value,
            'status_label' => $m->status->label(),
            'attendees' => $m->attendees ?? [],
            'agenda_items' => $m->agenda_items ?? [],
            'polls' => $m->polls ?? [],
            'summary_minutes' => $m->summary_minutes ?? '',
        ]);

        return response()->json([
            'meetings' => $meetings,
            'stats' => $stats,
        ]);
    }

    public function store(StoreMeetingSessionRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $meeting = SchoolMeetingSession::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'title' => trim($v['title']),
            'committee_name' => $v['committee_name'] ?? null,
            'meeting_date' => $v['meeting_date'],
            'start_time' => $v['start_time'] ?? null,
            'meeting_link' => $v['meeting_link'] ?? null,
            'chairperson_name' => $v['chairperson_name'] ?? $user->name,
            'status' => $v['status'],
            'attendees' => $v['attendees'] ?? [],
            'agenda_items' => $v['agenda_items'] ?? [],
            'polls' => $v['polls'] ?? [],
            'summary_minutes' => $v['summary_minutes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إنشاء وجدولة الاجتماع الافتراضي بنجاح.',
            'meeting' => ['id' => $meeting->id],
        ], 201);
    }

    public function update(UpdateMeetingSessionRequest $request, SchoolMeetingSession $meeting): JsonResponse
    {
        $meeting->update($request->validated());

        return response()->json([
            'message' => 'تم حفظ تحديثات الاجتماع والمحضر بنجاح.',
            'meeting' => [
                'id' => $meeting->id,
                'status' => $meeting->fresh()->status->value,
            ],
        ]);
    }

    public function vote(Request $request, SchoolMeetingSession $meeting): JsonResponse
    {
        if ($meeting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالتصويت في هذا الاجتماع.');
        }

        $validated = $request->validate([
            'poll_index' => ['required', 'integer', 'min:0'],
            'choice' => ['required', 'in:yes,no,abstain'],
        ]);

        $polls = $meeting->polls ?? [];
        $idx = $validated['poll_index'];
        if (! isset($polls[$idx])) {
            abort(422, 'بند التصويت غير موجود.');
        }

        $choice = $validated['choice'];
        $polls[$idx][$choice] = ((int) ($polls[$idx][$choice] ?? 0)) + 1;
        $meeting->update(['polls' => $polls]);

        return response()->json([
            'message' => 'تم تسجيل التصويت الإلكتروني بنجاح.',
            'polls' => $meeting->fresh()->polls,
        ]);
    }

    public function recordAutoAttendance(Request $request, SchoolMeetingSession $meeting): JsonResponse
    {
        if ($meeting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتسجيل الحضور في هذا الاجتماع.');
        }

        $validated = $request->validate([
            'attendee_name' => ['required', 'string', 'max:120'],
        ]);

        $name = trim($validated['attendee_name']);
        if ($name === '' || mb_strtolower($name) === 'fellow jitster') {
            return response()->json([
                'recorded' => false,
                'attendees' => $meeting->attendees ?? [],
            ]);
        }

        $attendees = array_values(array_filter(
            array_map(fn ($item) => trim((string) $item), $meeting->attendees ?? []),
            fn ($item) => $item !== ''
        ));

        $normalizedTarget = mb_strtolower($name);
        $alreadyExists = collect($attendees)->contains(
            fn (string $existing) => mb_strtolower($existing) === $normalizedTarget
        );

        if (! $alreadyExists) {
            $attendees[] = $name;
            $meeting->update(['attendees' => $attendees]);
        }

        return response()->json([
            'recorded' => ! $alreadyExists,
            'attendee_name' => $name,
            'attendees' => $attendees,
            'message' => $alreadyExists
                ? 'المشارك مسجل مسبقاً في قائمة الحضور.'
                : 'تم تسجيل حضور المشارك تلقائياً.',
        ]);
    }

    public function destroy(Request $request, SchoolMeetingSession $meeting): JsonResponse
    {
        if ($meeting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الاجتماع.');
        }

        $meeting->delete();

        return response()->json(['message' => 'تم حذف الاجتماع بنجاح.']);
    }
}
