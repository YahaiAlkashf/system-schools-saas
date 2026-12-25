<?php

namespace App\Http\Controllers\Principal;

use App\Enums\TrainingDeliveryMode;
use App\Enums\TrainingWorkshopStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreTrainingAttendeeRequest;
use App\Http\Requests\Principal\StoreTrainingWorkshopRequest;
use App\Http\Requests\Principal\UpdateTrainingWorkshopRequest;
use App\Models\SchoolTrainingAttendee;
use App\Models\SchoolTrainingWorkshop;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrainingHallController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $staff = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::TEACHER->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'role']);

        return Inertia::render('Principal/TrainingHall', [
            'schoolName' => $request->user()->school?->name ?? '',
            'principalName' => $request->user()->name ?? '',
            'staff' => $staff,
            'deliveryModes' => collect(TrainingDeliveryMode::cases())->map(fn (TrainingDeliveryMode $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->values(),
            'statuses' => collect(TrainingWorkshopStatus::cases())->map(fn (TrainingWorkshopStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $workshops = SchoolTrainingWorkshop::with('attendees')
            ->where('school_id', $schoolId)
            ->latest('workshop_date')
            ->latest('id')
            ->get();

        $totalAttendees = $workshops->sum(fn (SchoolTrainingWorkshop $w) => $w->attendees->where('attended', true)->count());
        $totalCerts = $workshops->sum(fn (SchoolTrainingWorkshop $w) => $w->attendees->whereNotNull('certificate_code')->count());

        $stats = [
            'total_workshops' => $workshops->count(),
            'total_hours' => (int) $workshops->sum('hours'),
            'total_attendees' => $totalAttendees,
            'total_certificates' => $totalCerts,
        ];

        $items = $workshops->map(fn (SchoolTrainingWorkshop $w) => [
            'id' => $w->id,
            'title' => $w->title,
            'trainer_name' => $w->trainer_name,
            'delivery_mode' => $w->delivery_mode->value,
            'delivery_mode_label' => $w->delivery_mode->label(),
            'workshop_date' => $w->workshop_date?->toDateString(),
            'hours' => $w->hours,
            'location_or_link' => $w->location_or_link ?? '',
            'status' => $w->status->value,
            'status_label' => $w->status->label(),
            'description' => $w->description ?? '',
            'attendees' => $w->attendees->map(fn (SchoolTrainingAttendee $a) => [
                'id' => $a->id,
                'user_id' => $a->user_id,
                'attendee_name' => $a->attendee_name,
                'attendee_role' => $a->attendee_role ?? '',
                'attended' => $a->attended,
                'certificate_code' => $a->certificate_code,
                'badge_title' => $a->badge_title ?? 'متدرب متميز',
            ])->values(),
        ]);

        return response()->json([
            'workshops' => $items,
            'stats' => $stats,
        ]);
    }

    public function store(StoreTrainingWorkshopRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $workshop = SchoolTrainingWorkshop::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'title' => trim($v['title']),
            'trainer_name' => trim($v['trainer_name']),
            'delivery_mode' => $v['delivery_mode'],
            'workshop_date' => $v['workshop_date'],
            'hours' => (int) $v['hours'],
            'location_or_link' => $v['location_or_link'] ?? null,
            'status' => $v['status'],
            'description' => $v['description'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم جدولة الورشة التدريبية بنجاح.',
            'workshop' => ['id' => $workshop->id],
        ], 201);
    }

    public function update(UpdateTrainingWorkshopRequest $request, SchoolTrainingWorkshop $workshop): JsonResponse
    {
        $workshop->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث الورشة التدريبية بنجاح.',
            'workshop' => ['id' => $workshop->id, 'status' => $workshop->fresh()->status->value],
        ]);
    }

    public function destroy(Request $request, SchoolTrainingWorkshop $workshop): JsonResponse
    {
        if ($workshop->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الورشة.');
        }

        $workshop->delete();

        return response()->json(['message' => 'تم حذف الورشة التدريبية بنجاح.']);
    }

    public function addAttendee(StoreTrainingAttendeeRequest $request, SchoolTrainingWorkshop $workshop): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();
        $attended = (bool) ($v['attended'] ?? true);

        $certCode = null;
        if ($attended) {
            $seq = SchoolTrainingAttendee::where('school_id', $user->school_id)->count() + 1;
            $certCode = sprintf('CERT-%d-%s-%04d', $user->school_id, now()->format('Y'), $seq);
        }

        $attendee = SchoolTrainingAttendee::create([
            'school_id' => $user->school_id,
            'workshop_id' => $workshop->id,
            'user_id' => $v['user_id'] ?? null,
            'attendee_name' => trim($v['attendee_name']),
            'attendee_role' => $v['attendee_role'] ?? 'معلم',
            'attended' => $attended,
            'certificate_code' => $certCode,
            'badge_title' => $v['badge_title'] ?? 'شارة التطوير المهني',
        ]);

        return response()->json([
            'message' => 'تم تسجيل المتدرب وإصدار الشهادة الرقمية بنجاح.',
            'attendee' => [
                'id' => $attendee->id,
                'certificate_code' => $attendee->certificate_code,
            ],
        ], 201);
    }

    public function toggleAttendance(Request $request, SchoolTrainingAttendee $attendee): JsonResponse
    {
        if ($attendee->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتعديل سجل هذا المتدرب.');
        }

        $newAttended = ! $attendee->attended;
        $certCode = $attendee->certificate_code;
        if ($newAttended && ! $certCode) {
            $seq = SchoolTrainingAttendee::where('school_id', $attendee->school_id)->count() + 1;
            $certCode = sprintf('CERT-%d-%s-%04d', $attendee->school_id, now()->format('Y'), $seq);
        }

        $attendee->update([
            'attended' => $newAttended,
            'certificate_code' => $newAttended ? $certCode : null,
        ]);

        return response()->json([
            'message' => 'تم تحديث حالة الحضور والشهادة.',
            'attendee' => [
                'id' => $attendee->id,
                'attended' => $attendee->fresh()->attended,
                'certificate_code' => $attendee->fresh()->certificate_code,
            ],
        ]);
    }

    public function recordAutoAttendance(Request $request, SchoolTrainingWorkshop $workshop): JsonResponse
    {
        $user = $request->user();
        if ($workshop->school_id !== $user->school_id) {
            abort(403, 'غير مصرح لك بتسجيل الحضور في هذه الورشة.');
        }

        $validated = $request->validate([
            'attendee_name' => ['required', 'string', 'max:120'],
            'user_id' => ['nullable', 'integer'],
        ]);

        $name = trim($validated['attendee_name']);
        if ($name === '' || mb_strtolower($name) === 'fellow jitster') {
            return response()->json(['recorded' => false]);
        }

        $schoolId = $user->school_id;
        $matchedUser = null;

        if (! empty($validated['user_id'])) {
            $matchedUser = User::where('school_id', $schoolId)
                ->where('id', (int) $validated['user_id'])
                ->first();
        }

        if (! $matchedUser) {
            $matchedUser = User::where('school_id', $schoolId)
                ->where('name', $name)
                ->first();
        }

        $existing = SchoolTrainingAttendee::where('workshop_id', $workshop->id)
            ->where(function ($q) use ($matchedUser, $name) {
                if ($matchedUser) {
                    $q->where('user_id', $matchedUser->id)
                        ->orWhereRaw('LOWER(TRIM(attendee_name)) = ?', [mb_strtolower($name)]);
                } else {
                    $q->whereRaw('LOWER(TRIM(attendee_name)) = ?', [mb_strtolower($name)]);
                }
            })
            ->first();

        if ($existing) {
            if ($existing->attended && $existing->certificate_code) {
                return response()->json([
                    'recorded' => false,
                    'already_attended' => true,
                    'attendee_name' => $existing->attendee_name,
                ]);
            }

            $certCode = $existing->certificate_code;
            if (! $certCode) {
                $seq = SchoolTrainingAttendee::where('school_id', $schoolId)->count() + 1;
                $certCode = sprintf('CERT-%d-%s-%04d', $schoolId, now()->format('Y'), $seq);
            }

            $existing->update([
                'user_id' => $existing->user_id ?? $matchedUser?->id,
                'attended' => true,
                'certificate_code' => $certCode,
            ]);

            return response()->json([
                'recorded' => true,
                'updated' => true,
                'attendee' => [
                    'id' => $existing->id,
                    'attendee_name' => $existing->attendee_name,
                    'certificate_code' => $certCode,
                ],
                'message' => 'تم تأكيد حضور المتدرب وإصدار الشهادة تلقائياً.',
            ]);
        }

        $seq = SchoolTrainingAttendee::where('school_id', $schoolId)->count() + 1;
        $certCode = sprintf('CERT-%d-%s-%04d', $schoolId, now()->format('Y'), $seq);

        $attendee = SchoolTrainingAttendee::create([
            'school_id' => $schoolId,
            'workshop_id' => $workshop->id,
            'user_id' => $matchedUser?->id,
            'attendee_name' => $matchedUser?->name ?? $name,
            'attendee_role' => $matchedUser ? 'منسوب المدرسة' : 'مشارك خارجي',
            'attended' => true,
            'certificate_code' => $certCode,
            'badge_title' => 'شارة التطوير المهني',
        ]);

        return response()->json([
            'recorded' => true,
            'created' => true,
            'attendee' => [
                'id' => $attendee->id,
                'attendee_name' => $attendee->attendee_name,
                'certificate_code' => $attendee->certificate_code,
            ],
            'message' => 'تم تسجيل حضور المتدرب وإصدار الشهادة الرقمية تلقائياً.',
        ], 201);
    }

    public function removeAttendee(Request $request, SchoolTrainingAttendee $attendee): JsonResponse
    {
        if ($attendee->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا المتدرب.');
        }

        $attendee->delete();

        return response()->json(['message' => 'تم إزالة المتدرب من الكشف.']);
    }
}
