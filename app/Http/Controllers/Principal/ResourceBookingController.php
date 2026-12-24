<?php

namespace App\Http\Controllers\Principal;

use App\Enums\LabResourceType;
use App\Enums\ResourceBookingStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreResourceBookingRequest;
use App\Http\Requests\Principal\StoreSchoolResourceRequest;
use App\Http\Requests\Principal\UpdateResourceBookingRequest;
use App\Http\Requests\Principal\UpdateSchoolResourceRequest;
use App\Models\ResourceBooking;
use App\Models\SchoolClassroom;
use App\Models\SchoolResource;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ResourceBookingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $user->school_id;

        $teachers = User::query()
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->with('teacher:id,user_id,subject')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'subject' => $u->teacher?->subject ?? '',
            ]);

        $classrooms = SchoolClassroom::where('school_id', $schoolId)
            ->orderBy('grade')
            ->orderBy('name')
            ->get(['id', 'name', 'grade']);

        $component = $user->isVicePrincipal()
            ? 'VicePrincipal/LabsResources'
            : 'Principal/LabsResources';

        return Inertia::render($component, [
            'teachers' => $teachers,
            'classrooms' => $classrooms,
            'schoolName' => $user->school?->name ?? '',
            'resourceTypes' => collect(LabResourceType::cases())->map(fn (LabResourceType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
                'default_capacity' => $t->defaultCapacity(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $resources = SchoolResource::where('school_id', $schoolId)
            ->where('is_active', true)
            ->withCount('bookings')
            ->orderBy('id')
            ->get()
            ->map(fn (SchoolResource $r) => [
                'id' => $r->id,
                'type' => $r->type->value,
                'type_label' => $r->type->label(),
                'name' => $r->name,
                'capacity' => $r->capacity,
                'location' => $r->location ?? '',
                'bookings_count' => $r->bookings_count ?? 0,
            ]);

        $weekStartInput = trim((string) $request->input('week_start', ''));
        $weekStart = $weekStartInput
            ? Carbon::parse($weekStartInput)->startOfDay()
            : now()->startOfWeek(Carbon::SUNDAY)->startOfDay();
        $weekEnd = $weekStart->copy()->addDays(4)->endOfDay(); // Sunday .. Thursday

        $baseQuery = ResourceBooking::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'pending' => (clone $baseQuery)->where('status', ResourceBookingStatus::PENDING->value)->count(),
            'approved' => (clone $baseQuery)->where('status', ResourceBookingStatus::APPROVED->value)->count(),
            'completed' => (clone $baseQuery)->where('status', ResourceBookingStatus::COMPLETED->value)->count(),
            'rejected' => (clone $baseQuery)->where('status', ResourceBookingStatus::REJECTED->value)->count(),
        ];

        $weekQuery = (clone $baseQuery)
            ->with(['resource:id,name,type', 'teacher:id,name', 'classroom:id,name'])
            ->whereBetween('booking_date', [$weekStart->toDateString(), $weekEnd->toDateString()]);

        if ($resourceId = (int) $request->input('resource_id', 0)) {
            $weekQuery->where('school_resource_id', $resourceId);
        }

        $weekBookings = $weekQuery
            ->orderBy('booking_date')
            ->orderBy('period_number')
            ->get()
            ->map(fn (ResourceBooking $b) => $this->formatBooking($b));

        $allQuery = (clone $baseQuery)
            ->with(['resource:id,name,type', 'teacher:id,name', 'classroom:id,name']);

        if ($status = ResourceBookingStatus::tryFrom((string) $request->input('status', ''))) {
            $allQuery->where('status', $status->value);
        }

        if ($resourceId) {
            $allQuery->where('school_resource_id', $resourceId);
        }

        $allBookings = $allQuery
            ->latest('booking_date')
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn (ResourceBooking $b) => $this->formatBooking($b));

        // Analytics: per-resource utilization & top activating teachers
        $activeStatuses = [ResourceBookingStatus::APPROVED->value, ResourceBookingStatus::COMPLETED->value];
        $resourceStats = $resources->map(function ($r) use ($schoolId, $activeStatuses) {
            $total = ResourceBooking::where('school_id', $schoolId)
                ->where('school_resource_id', $r['id'])
                ->whereIn('status', $activeStatuses)
                ->count();
            $completed = ResourceBooking::where('school_id', $schoolId)
                ->where('school_resource_id', $r['id'])
                ->where('status', ResourceBookingStatus::COMPLETED->value)
                ->count();

            return [
                'id' => $r['id'],
                'name' => $r['name'],
                'total_bookings' => $total,
                'completed_bookings' => $completed,
            ];
        })->values();

        $topTeachers = ResourceBooking::query()
            ->where('school_id', $schoolId)
            ->whereIn('status', $activeStatuses)
            ->with('teacher:id,name')
            ->get()
            ->groupBy('teacher_user_id')
            ->map(function ($items) {
                $first = $items->first();

                return [
                    'teacher_id' => $first->teacher_user_id,
                    'teacher_name' => $first->teacher?->name ?? 'معلم',
                    'total_bookings' => $items->count(),
                    'completed_reports' => $items->where('status', ResourceBookingStatus::COMPLETED)->count(),
                ];
            })
            ->sortByDesc('total_bookings')
            ->values()
            ->take(10);

        return response()->json([
            'week_start' => $weekStart->toDateString(),
            'week_end' => $weekEnd->toDateString(),
            'resources' => $resources,
            'week_bookings' => $weekBookings,
            'bookings' => $allBookings,
            'counts' => $counts,
            'analytics' => [
                'by_resource' => $resourceStats,
                'top_teachers' => $topTeachers,
            ],
        ]);
    }

    public function store(StoreResourceBookingRequest $request): JsonResponse
    {
        $user = $request->user();
        $schoolId = $user->school_id;
        $v = $request->validated();

        $date = Carbon::parse($v['booking_date']);
        $dayOfWeek = $date->dayOfWeek; // 0=Sunday .. 4=Thursday

        // Strict conflict check: same resource + same date + same period (excluding rejected)
        $conflict = ResourceBooking::with(['resource:id,name', 'teacher:id,name'])
            ->where('school_id', $schoolId)
            ->where('school_resource_id', (int) $v['school_resource_id'])
            ->whereDate('booking_date', $date->toDateString())
            ->where('period_number', (int) $v['period_number'])
            ->where('status', '!=', ResourceBookingStatus::REJECTED->value)
            ->first();

        if ($conflict) {
            return response()->json([
                'message' => "تعارض في الحجز: ({$conflict->resource?->name}) محجوزة بالفعل في نفس اليوم والحصة {$conflict->period_number} للمعلم {$conflict->teacher?->name}.",
            ], 422);
        }

        $booking = ResourceBooking::create([
            'school_id' => $schoolId,
            'school_resource_id' => (int) $v['school_resource_id'],
            'teacher_user_id' => (int) $v['teacher_user_id'],
            'classroom_id' => $v['classroom_id'] ?? null,
            'booking_date' => $date->toDateString(),
            'day_of_week' => $dayOfWeek,
            'period_number' => (int) $v['period_number'],
            'subject' => trim($v['subject']),
            'lesson_topic' => $v['lesson_topic'] ?? null,
            'status' => ResourceBookingStatus::tryFrom((string) ($v['status'] ?? '')) ?? ResourceBookingStatus::APPROVED,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل حجز القاعة / المعمل بنجاح بدون تعارض.',
            'booking' => [
                'id' => $booking->id,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
            ],
        ], 201);
    }

    public function update(UpdateResourceBookingRequest $request, ResourceBooking $booking): JsonResponse
    {
        $v = $request->validated();
        $booking->update($v);
        $booking->refresh();

        return response()->json([
            'message' => 'تم تحديث حالة وتقرير الحجز بنجاح.',
            'booking' => [
                'id' => $booking->id,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
            ],
        ]);
    }

    public function destroy(Request $request, ResourceBooking $booking): JsonResponse
    {
        if ($booking->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الحجز.');
        }

        $booking->delete();

        return response()->json([
            'message' => 'تم إلغاء الحجز بنجاح.',
        ]);
    }

    public function storeResource(StoreSchoolResourceRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();
        $type = LabResourceType::from($v['type']);

        $resource = SchoolResource::create([
            'school_id' => $user->school_id,
            'type' => $type,
            'name' => $v['name'],
            'capacity' => isset($v['capacity']) ? (int) $v['capacity'] : $type->defaultCapacity(),
            'location' => $v['location'] ?? null,
            'is_active' => true,
        ]);

        return response()->json([
            'message' => "تمت إضافة «{$resource->name}» بنجاح.",
            'resource' => [
                'id' => $resource->id,
                'name' => $resource->name,
            ],
        ], 201);
    }

    public function updateResource(UpdateSchoolResourceRequest $request, SchoolResource $resource): JsonResponse
    {
        $v = $request->validated();
        $resource->update($v);
        $resource->refresh();

        return response()->json([
            'message' => "تم تحديث بيانات «{$resource->name}» بنجاح.",
            'resource' => [
                'id' => $resource->id,
                'name' => $resource->name,
            ],
        ]);
    }

    public function destroyResource(Request $request, SchoolResource $resource): JsonResponse
    {
        if ($resource->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا المرفق.');
        }

        $resource->delete();

        return response()->json([
            'message' => 'تم حذف المعمل / القاعة بنجاح.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatBooking(ResourceBooking $b): array
    {
        return [
            'id' => $b->id,
            'school_resource_id' => $b->school_resource_id,
            'resource_name' => $b->resource?->name ?? '',
            'teacher_user_id' => $b->teacher_user_id,
            'teacher_name' => $b->teacher?->name ?? '',
            'classroom_id' => $b->classroom_id,
            'classroom_name' => $b->classroom?->name ?? '',
            'booking_date' => $b->booking_date?->toDateString(),
            'day_of_week' => $b->day_of_week,
            'period_number' => $b->period_number,
            'subject' => $b->subject,
            'lesson_topic' => $b->lesson_topic ?? '',
            'status' => $b->status->value,
            'status_label' => $b->status->label(),
            'execution_report' => $b->execution_report ?? '',
            'room_condition' => $b->room_condition ?? '',
            'rating' => $b->rating ?? '',
        ];
    }
}
