<?php

namespace App\Services;

use App\Enums\HealthConditionSeverity;
use App\Enums\WarningAlertStatus;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use App\Models\SchoolEarlyWarning;
use App\Models\StudentHealthRecord;

class EarlyWarningSyncService
{
    public function mapHealthSeverityToRisk(HealthConditionSeverity $severity): WarningRiskLevel
    {
        return match ($severity) {
            HealthConditionSeverity::LOW => WarningRiskLevel::LOW,
            HealthConditionSeverity::MODERATE => WarningRiskLevel::MEDIUM,
            HealthConditionSeverity::HIGH => WarningRiskLevel::HIGH,
            HealthConditionSeverity::CRITICAL => WarningRiskLevel::CRITICAL,
        };
    }

    public function isAutoEscalatable(HealthConditionSeverity $severity): bool
    {
        return in_array($severity, [HealthConditionSeverity::HIGH, HealthConditionSeverity::CRITICAL], true);
    }

    /**
     * Create a Nabbih early warning linked to a health clinic record if none exists yet.
     * Returns the created warning, or null if an active warning is already linked.
     */
    public function createFromHealthRecord(StudentHealthRecord $health, ?int $actorId = null): ?SchoolEarlyWarning
    {
        $exists = SchoolEarlyWarning::where('school_id', $health->school_id)
            ->where('health_record_id', $health->id)
            ->exists();

        if ($exists) {
            return null;
        }

        $health->loadMissing('student:id,parent_phone');
        $phone = $health->emergency_phone ?: $health->student?->parent_phone;

        $details = "حالة صحية مرصودة بالعيادة المدرسية: {$health->condition_name} (درجة الخطورة: {$health->severity->label()}).";
        if (! empty($health->notes)) {
            $details .= " ملاحظات: {$health->notes}";
        }

        $plan = ! empty($health->emergency_protocol)
            ? "البروتوكول الإسعافي: {$health->emergency_protocol}"
            : 'متابعة الحالة الصحية بالتنسيق مع المرشد الطلابي والعيادة المدرسية وإبلاغ المعلمين المعنيين.';

        return SchoolEarlyWarning::create([
            'school_id' => $health->school_id,
            'student_id' => $health->student_id,
            'health_record_id' => $health->id,
            'student_name' => $health->student_name,
            'classroom_name' => $health->classroom_name,
            'parent_phone' => $phone,
            'category' => WarningCategory::HEALTH_CONCERN,
            'risk_level' => $this->mapHealthSeverityToRisk($health->severity),
            'status' => WarningAlertStatus::OPEN,
            'indicator_details' => $details,
            'intervention_plan' => $plan,
            'created_by' => $actorId ?? $health->created_by,
        ]);
    }

    /**
     * Scan all high/critical health records for a school and raise Nabbih alerts for unlinked ones.
     */
    public function scanHealthRecordsForSchool(int $schoolId, ?int $actorId = null): int
    {
        $records = StudentHealthRecord::with('student:id,parent_phone')
            ->where('school_id', $schoolId)
            ->whereIn('severity', [
                HealthConditionSeverity::HIGH->value,
                HealthConditionSeverity::CRITICAL->value,
            ])
            ->whereDoesntHave('earlyWarnings')
            ->get();

        $created = 0;
        foreach ($records as $record) {
            if ($this->createFromHealthRecord($record, $actorId)) {
                $created++;
            }
        }

        return $created;
    }
}
