<?php

namespace App\Services;

use App\Enums\TeacherAttendanceType;
use App\Models\TeacherAbsence;
use Carbon\Carbon;

class TeacherAbsenceService
{
    /**
     * Record (or refresh) a teacher absence or lateness entry for a date.
     *
     * @param  array<string, mixed>  $data  validated absence data
     */
    public function record(int $schoolId, int $recordedBy, array $data): TeacherAbsence
    {
        $date = Carbon::parse($data['absence_date']);
        $dateString = $date->toDateString();
        $periodNumber = (int) ($data['period_number'] ?? 0);

        $attributes = [
            'day_of_week' => $date->dayOfWeek,
            'reason' => $data['reason'] ?? null,
            'notes' => $data['notes'] ?? null,
            'recorded_by' => $recordedBy,
        ];

        // البحث بالتاريخ المجرد (whereDate) لا بمطابقة النص، فتصمد المقارنة حتى لو خُزّن
        // التاريخ سابقاً بصيغة تحمل الوقت.
        $absence = TeacherAbsence::query()
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', (int) $data['teacher_user_id'])
            ->whereDate('absence_date', $dateString)
            ->where('type', $data['type'])
            ->where('period_number', $periodNumber)
            ->first();

        if ($absence) {
            $absence->update($attributes);

            return $absence;
        }

        return TeacherAbsence::create([
            'school_id' => $schoolId,
            'teacher_user_id' => (int) $data['teacher_user_id'],
            'absence_date' => $dateString,
            'type' => $data['type'],
            'period_number' => $periodNumber,
            ...$attributes,
        ]);
    }

    public function cancel(TeacherAbsence $absence): void
    {
        $absence->delete();
    }

    /**
     * The absence and lateness entries of one school day, newest teacher name first.
     *
     * @return array<int, array<string, mixed>>
     */
    public function listForDate(int $schoolId, string $date): array
    {
        return TeacherAbsence::query()
            ->with('teacher:id,name')
            ->where('school_id', $schoolId)
            ->whereDate('absence_date', $date)
            ->orderBy('period_number')
            ->orderBy('id')
            ->get()
            ->map(fn (TeacherAbsence $a) => [
                'id' => $a->id,
                'teacher_user_id' => $a->teacher_user_id,
                'teacher_name' => $a->teacher?->name ?? '',
                'type' => $a->type->value,
                'type_label' => $a->type->label(),
                'period_number' => $a->period_number,
                'reason' => $a->reason ?? '',
                'notes' => $a->notes ?? '',
            ])
            ->values()
            ->all();
    }

    /**
     * Teachers marked absent or late on a date, to highlight them in the waiting panel.
     *
     * @return array<int, int>
     */
    public function teacherIdsForDate(int $schoolId, string $date, ?TeacherAttendanceType $type = null): array
    {
        return TeacherAbsence::query()
            ->where('school_id', $schoolId)
            ->whereDate('absence_date', $date)
            ->when($type, fn ($q) => $q->where('type', $type->value))
            ->pluck('teacher_user_id')
            ->unique()
            ->values()
            ->all();
    }
}
