<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ClassroomVisitObserverRole;
use App\Enums\ClassroomVisitStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreClassroomVisitRequest;
use App\Http\Requests\Principal\UpdateClassroomVisitRequest;
use App\Models\ClassroomVisit;
use App\Models\TimetableEntry;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClassroomVisitController extends Controller
{
    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $query = ClassroomVisit::query()
            ->with(['observer:id,name', 'teacher:id,name', 'classroom:id,name'])
            ->where('school_id', $schoolId);

        if ($role = ClassroomVisitObserverRole::tryFrom((string) $request->input('observer_role', ''))) {
            $query->where('observer_role', $role->value);
        }

        $visits = $query->orderByDesc('visit_date')->orderBy('period_number')->get()->map(fn (ClassroomVisit $v) => [
            'id' => $v->id,
            'observer_user_id' => $v->observer_user_id,
            'observer_name' => $v->observer?->name ?? '',
            'observer_role' => $v->observer_role->value,
            'observer_role_label' => $v->observer_role->label(),
            'teacher_user_id' => $v->teacher_user_id,
            'teacher_name' => $v->teacher?->name ?? '',
            'classroom_id' => $v->classroom_id,
            'classroom_name' => $v->classroom?->name ?? '—',
            'visit_date' => $v->visit_date?->toDateString(),
            'period_number' => $v->period_number,
            'subject' => $v->subject ?? '',
            'status' => $v->status->value,
            'status_label' => $v->status->label(),
            'rating_score' => $v->rating_score,
            'notes' => $v->notes ?? '',
        ])->values();

        $observers = User::query()
            ->where('school_id', $schoolId)
            ->whereIn('role', [UserRole::PRINCIPAL->value, UserRole::VICE_PRINCIPAL->value])
            ->get(['id', 'name', 'role'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'observer_role' => $u->isPrincipal()
                    ? ClassroomVisitObserverRole::PRINCIPAL->value
                    : ClassroomVisitObserverRole::VICE_PRINCIPAL->value,
            ])->values();

        return response()->json([
            'visits' => $visits,
            'observers' => $observers,
            'observer_roles' => ClassroomVisitObserverRole::options(),
            'statuses' => ClassroomVisitStatus::options(),
        ]);
    }

    public function store(StoreClassroomVisitRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $observerId = ! empty($v['observer_user_id']) ? (int) $v['observer_user_id'] : $user->id;

        $visit = ClassroomVisit::create([
            'school_id' => $user->school_id,
            'observer_user_id' => $observerId,
            'observer_role' => $v['observer_role'],
            'teacher_user_id' => (int) $v['teacher_user_id'],
            'classroom_id' => $v['classroom_id'] ?? null,
            'visit_date' => $v['visit_date'],
            'period_number' => (int) $v['period_number'],
            'subject' => $v['subject'] ?? null,
            'status' => ClassroomVisitStatus::SCHEDULED,
            'notes' => $v['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم جدولة الزيارة الصفية بنجاح.',
            'visit' => ['id' => $visit->id],
        ], 201);
    }

    /**
     * Auto-generate a balanced weekly classroom visit plan split fairly between Principal and Vice Principals.
     */
    public function autoGenerate(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $startDate = $request->input('start_date')
            ? Carbon::parse((string) $request->input('start_date'))
            : Carbon::now()->next(Carbon::SUNDAY);

        $observers = User::query()
            ->where('school_id', $schoolId)
            ->whereIn('role', [UserRole::PRINCIPAL->value, UserRole::VICE_PRINCIPAL->value])
            ->get(['id', 'role']);

        if ($observers->isEmpty()) {
            $observers = collect([$request->user()]);
        }

        $entries = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->whereNotNull('teacher_user_id')
            ->get()
            ->unique('teacher_user_id')
            ->values();

        $created = 0;
        foreach ($entries as $idx => $entry) {
            $observer = $observers[$idx % $observers->count()];
            $visitDate = $startDate->copy()->addDays((int) $entry->day_of_week)->toDateString();

            $exists = ClassroomVisit::where('school_id', $schoolId)
                ->where('teacher_user_id', $entry->teacher_user_id)
                ->whereDate('visit_date', $visitDate)
                ->exists();

            if ($exists) {
                continue;
            }

            ClassroomVisit::create([
                'school_id' => $schoolId,
                'observer_user_id' => $observer->id,
                'observer_role' => $observer->isPrincipal()
                    ? ClassroomVisitObserverRole::PRINCIPAL
                    : ClassroomVisitObserverRole::VICE_PRINCIPAL,
                'teacher_user_id' => $entry->teacher_user_id,
                'classroom_id' => $entry->classroom_id,
                'visit_date' => $visitDate,
                'period_number' => $entry->period_number,
                'subject' => $entry->subject,
                'status' => ClassroomVisitStatus::SCHEDULED,
                'notes' => 'توليد تلقائي متوازن لخطة الزيارات الصفية',
            ]);
            $created++;
        }

        return response()->json([
            'message' => "تم توليد {$created} زيارة صفية متوازنة بين المدير والوكيل بنجاح.",
            'created_count' => $created,
        ], 201);
    }

    public function update(UpdateClassroomVisitRequest $request, ClassroomVisit $visit): JsonResponse
    {
        if ($visit->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();
        $visit->update([
            'status' => $v['status'],
            'rating_score' => $v['rating_score'] ?? $visit->rating_score,
            'notes' => $v['notes'] ?? $visit->notes,
        ]);

        return response()->json([
            'message' => 'تم تحديث حالة الزيارة الصفية بنجاح.',
        ]);
    }

    public function destroy(Request $request, ClassroomVisit $visit): JsonResponse
    {
        if ($visit->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $visit->delete();

        return response()->json(['message' => 'تم حذف الزيارة الصفية.']);
    }
}
