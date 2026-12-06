<?php

namespace App\Services;

use App\Models\TimetableEntry;
use App\Models\WaitingAssignment;

class WaitingAssignmentService
{
    /**
     * Whether the teacher already has a regular class at that day and period.
     */
    public function hasRegularClass(int $schoolId, int $teacherId, int $dayOfWeek, int $periodNumber): bool
    {
        return TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $teacherId)
            ->where('day_of_week', $dayOfWeek)
            ->where('period_number', $periodNumber)
            ->exists();
    }

    /**
     * Create or update a waiting assignment. Returns null when the substitute teacher
     * already has a regular class at that slot (nothing is saved in that case).
     *
     * @param  array<string, mixed>  $data  validated waiting data
     */
    public function assign(int $schoolId, int $createdBy, array $data): ?WaitingAssignment
    {
        if ($this->hasRegularClass(
            $schoolId,
            (int) $data['substitute_teacher_id'],
            (int) $data['day_of_week'],
            (int) $data['period_number'],
        )) {
            return null;
        }

        return WaitingAssignment::updateOrCreate(
            [
                'school_id' => $schoolId,
                'waiting_date' => $data['waiting_date'],
                'classroom_id' => $data['classroom_id'],
                'period_number' => $data['period_number'],
            ],
            [
                'day_of_week' => $data['day_of_week'],
                'absent_teacher_id' => $data['absent_teacher_id'],
                'substitute_teacher_id' => $data['substitute_teacher_id'],
                'subject' => $data['subject'] ?? null,
                'notes' => $data['notes'] ?? null,
                'created_by' => $createdBy,
            ]
        );
    }

    /**
     * Cancel a waiting assignment and return its date (Y-m-d) for refreshing the payload.
     */
    public function cancel(WaitingAssignment $waiting): string
    {
        $dateStr = $waiting->waiting_date->toDateString();
        $waiting->delete();

        return $dateStr;
    }
}
