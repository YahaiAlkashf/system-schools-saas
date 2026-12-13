<?php

namespace App\Http\Controllers\AdminStaff;

use App\Enums\AcademicCalendarRegion;
use App\Enums\CalendarEventType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveCalendarEventRequest;
use App\Models\AcademicCalendarEvent;
use App\Services\FawazCalendarSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function __construct(
        private readonly FawazCalendarSyncService $syncService
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $region = AcademicCalendarRegion::tryFrom((string) $school->calendar_region)
            ?? AcademicCalendarRegion::REST;

        $summary = $this->syncService->buildSummaryForSchool($school);

        $query = AcademicCalendarEvent::query()
            ->where(function ($q) use ($school, $region) {
                $q->where('school_id', $school->id)
                    ->orWhere(function ($q2) use ($region) {
                        $q2->whereNull('school_id')
                            ->whereIn('region', [$region->value, 'all']);
                    });
            });

        if ($type = CalendarEventType::tryFrom((string) $request->input('type', ''))) {
            $query->where('type', $type->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%");
            });
        }

        $events = $query->orderBy('start_date')->get()->map(fn (AcademicCalendarEvent $ev) => [
            'id' => $ev->id,
            'title' => $ev->title,
            'emoji' => $ev->emoji,
            'type' => $ev->type->value,
            'type_label' => $ev->type->label(),
            'start_date' => $ev->start_date->toDateString(),
            'end_date' => $ev->end_date?->toDateString(),
            'term' => $ev->term,
            'notes' => $ev->notes ?? '',
            'is_school_event' => $ev->school_id !== null,
        ])->values();

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'summary' => $summary,
                'events' => $events,
            ]);
        }

        return Inertia::render('AdminStaff/Calendar', [
            'initialSummary' => $summary,
            'initialEvents' => $events,
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        return response()->json([
            'summary' => $this->syncService->buildSummaryForSchool($request->user()->school),
        ]);
    }

    public function storeEvent(SaveCalendarEventRequest $request): JsonResponse
    {
        $school = $request->user()->school;
        $v = $request->validated();

        $event = AcademicCalendarEvent::create([
            'school_id' => $school->id,
            'region' => $school->calendar_region ?: AcademicCalendarRegion::REST->value,
            'title' => trim($v['title']),
            'emoji' => '📋',
            'type' => CalendarEventType::SCHOOL_EVENT->value,
            'start_date' => $v['start_date'],
            'end_date' => $v['end_date'] ?? null,
            'term' => $v['term'] ?? null,
            'notes' => $v['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تمت إضافة الموعد الإداري إلى التقويم بنجاح.',
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'emoji' => $event->emoji,
                'type' => $event->type->value,
                'type_label' => $event->type->label(),
                'start_date' => $event->start_date->toDateString(),
                'end_date' => $event->end_date?->toDateString(),
                'term' => $event->term,
                'notes' => $event->notes ?? '',
                'is_school_event' => true,
            ],
        ], 201);
    }

    public function destroyEvent(Request $request, AcademicCalendarEvent $event): JsonResponse
    {
        if ($event->school_id === null || $event->school_id !== $request->user()->school_id) {
            abort(403, 'لا يمكنك حذف هذه الفعالية.');
        }

        $event->delete();

        return response()->json([
            'message' => 'تم حذف الموعد بنجاح.',
        ]);
    }
}
