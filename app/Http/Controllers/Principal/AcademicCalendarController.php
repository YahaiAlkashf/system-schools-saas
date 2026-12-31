<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AcademicCalendarRegion;
use App\Enums\CalendarEventType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveCalendarEventRequest;
use App\Models\AcademicCalendarEvent;
use App\Services\FawazCalendarSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AcademicCalendarController extends Controller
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

        return Inertia::render('Principal/AcademicCalendar', [
            'initialSummary' => $summary,
            'initialEvents' => $events,
            'regions' => collect(AcademicCalendarRegion::cases())->map(fn ($r) => [
                'value' => $r->value,
                'label' => $r->label(),
            ])->values(),
            'sourceUrl' => FawazCalendarSyncService::SOURCE_URL,
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        $school = $request->user()->school;
        if (! $school) {
            return response()->json([
                'summary' => null,
            ]);
        }

        return response()->json([
            'summary' => $this->syncService->buildSummaryForSchool($school),
        ]);
    }

    public function sync(Request $request): JsonResponse
    {
        try {
            $result = $this->syncService->syncFromUrl();
            $school = $request->user()->school;

            return response()->json([
                'message' => "تمت مزامنة التقويم الدراسي ({$result['academic_year']}) بنجاح — {$result['events_synced']} حدث ومناسبة.",
                'sync' => $result,
                'summary' => $this->syncService->buildSummaryForSchool($school),
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => $e->getMessage() ?: 'حدث خطأ أثناء مزامنة التقويم الدراسي.',
            ], 502);
        }
    }

    public function updateRegion(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'region' => ['required', 'string', Rule::enum(AcademicCalendarRegion::class)],
        ]);

        $school = $request->user()->school;
        $school->forceFill([
            'calendar_region' => $validated['region'],
        ])->save();

        return response()->json([
            'message' => 'تم تحديث المنطقة التعليمية للتقويم بنجاح.',
            'summary' => $this->syncService->buildSummaryForSchool($school),
        ]);
    }

    public function storeEvent(SaveCalendarEventRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $school = $request->user()->school;

        $event = AcademicCalendarEvent::create([
            'academic_calendar_id' => null,
            'school_id' => $school->id,
            'created_by' => $request->user()->id,
            'region' => $school->calendar_region ?: AcademicCalendarRegion::REST->value,
            'type' => CalendarEventType::SCHOOL_EVENT,
            'title' => trim($validated['title']),
            'emoji' => '🏫',
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'] ?? $validated['start_date'],
            'term' => $validated['term'] ?? null,
            'notes' => isset($validated['notes']) ? trim((string) $validated['notes']) : null,
        ]);

        return response()->json([
            'message' => 'تمت إضافة الفعالية المدرسية بنجاح.',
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
            abort(403, 'لا يمكن حذف الأحداث الوزارية أو فعاليات مدرسة أخرى.');
        }

        $event->delete();

        return response()->json([
            'message' => 'تم حذف الفعالية المدرسية بنجاح.',
        ]);
    }
}
