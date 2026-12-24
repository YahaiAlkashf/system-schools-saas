<?php

namespace Tests\Feature;

use App\Enums\HealthConditionSeverity;
use App\Enums\UserRole;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use App\Models\School;
use App\Models\SchoolEarlyWarning;
use App\Models\StudentHealthRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NabbihHealthClinicIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(): User
    {
        $school = School::create([
            'name' => 'مدرسة الاختبار الصحية',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        return User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'مدير المدرسة',
        ]);
    }

    public function test_high_and_critical_health_records_auto_escalate_to_nabbih(): void
    {
        $principal = $this->createPrincipal();

        $res = $this->actingAs($principal)->postJson('/principal/student-care/health', [
            'student_name' => 'خالد العتيبي',
            'classroom_name' => 'أول ثانوي أ',
            'condition_name' => 'ربو حاد',
            'severity' => HealthConditionSeverity::CRITICAL->value,
            'emergency_phone' => '0551234567',
            'emergency_protocol' => 'إعطاء البخاخ فوراً وإبلاغ ولي الأمر',
        ]);

        $res->assertCreated()
            ->assertJsonPath('auto_escalated_to_nabbih', true);

        $healthId = $res->json('health.id');
        $warningId = $res->json('nabbih_warning_id');

        $this->assertDatabaseHas('school_early_warnings', [
            'id' => $warningId,
            'school_id' => $principal->school_id,
            'health_record_id' => $healthId,
            'student_name' => 'خالد العتيبي',
            'category' => WarningCategory::HEALTH_CONCERN->value,
            'risk_level' => WarningRiskLevel::CRITICAL->value,
            'parent_phone' => '0551234567',
        ]);

        // Clinic data reports in_nabbih = true
        $dataRes = $this->actingAs($principal)->getJson('/principal/student-care/data');
        $dataRes->assertOk()
            ->assertJsonPath('health_records.0.in_nabbih', true)
            ->assertJsonPath('health_records.0.nabbih_warning_id', $warningId);
    }

    public function test_moderate_health_record_can_be_manually_escalated_once(): void
    {
        $principal = $this->createPrincipal();

        $createRes = $this->actingAs($principal)->postJson('/principal/student-care/health', [
            'student_name' => 'سعد القحطاني',
            'condition_name' => 'حساسية موسمية',
            'severity' => HealthConditionSeverity::MODERATE->value,
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('auto_escalated_to_nabbih', false);

        $healthId = $createRes->json('health.id');
        $this->assertDatabaseCount('school_early_warnings', 0);

        // Manual escalation succeeds
        $escRes = $this->actingAs($principal)->postJson("/principal/student-care/health/{$healthId}/escalate-nabbih");
        $escRes->assertCreated();

        $this->assertDatabaseHas('school_early_warnings', [
            'health_record_id' => $healthId,
            'category' => WarningCategory::HEALTH_CONCERN->value,
            'risk_level' => WarningRiskLevel::MEDIUM->value,
        ]);

        // Duplicate escalation is blocked with 422
        $dupRes = $this->actingAs($principal)->postJson("/principal/student-care/health/{$healthId}/escalate-nabbih");
        $dupRes->assertStatus(422);
        $this->assertDatabaseCount('school_early_warnings', 1);
    }

    public function test_nabbih_auto_scan_picks_up_unlinked_high_and_critical_health_records_without_duplicates(): void
    {
        $principal = $this->createPrincipal();

        $highRecord = StudentHealthRecord::create([
            'school_id' => $principal->school_id,
            'student_name' => 'فهد الشمري',
            'condition_name' => 'سكري من النوع الأول',
            'severity' => HealthConditionSeverity::HIGH,
            'emergency_protocol' => 'قياس السكر وتقديم عصير عند الهبوط',
            'emergency_phone' => '0509876543',
            'created_by' => $principal->id,
        ]);

        StudentHealthRecord::create([
            'school_id' => $principal->school_id,
            'student_name' => 'عمر الحربي',
            'condition_name' => 'صداع بسيط',
            'severity' => HealthConditionSeverity::LOW,
            'created_by' => $principal->id,
        ]);

        $scan1 = $this->actingAs($principal)->postJson('/principal/early-warning/auto-scan');
        $scan1->assertOk()
            ->assertJsonPath('created', 1)
            ->assertJsonPath('health_created', 1);

        $this->assertDatabaseHas('school_early_warnings', [
            'school_id' => $principal->school_id,
            'health_record_id' => $highRecord->id,
            'category' => WarningCategory::HEALTH_CONCERN->value,
            'risk_level' => WarningRiskLevel::HIGH->value,
        ]);

        // Re-running auto-scan creates 0 duplicates
        $scan2 = $this->actingAs($principal)->postJson('/principal/early-warning/auto-scan');
        $scan2->assertOk()
            ->assertJsonPath('created', 0);

        // Filtering early-warning data by category=health_concern works
        $listRes = $this->actingAs($principal)->getJson('/principal/early-warning/data?category=health_concern');
        $listRes->assertOk()
            ->assertJsonCount(1, 'warnings')
            ->assertJsonPath('warnings.0.health_record_id', $highRecord->id)
            ->assertJsonPath('stats.health_alerts', 1);
    }
}
