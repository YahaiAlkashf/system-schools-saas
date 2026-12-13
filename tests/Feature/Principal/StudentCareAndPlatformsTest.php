<?php

namespace Tests\Feature\Principal;

use App\Enums\HealthConditionSeverity;
use App\Enums\IepPlanStatus;
use App\Enums\InitiativeStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentCareAndPlatformsTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الرعاية'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_manage_volunteer_40h_clinic_health_and_iep_plans(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/student-care')->assertOk();

        // 1. Volunteer 40h
        $volRes = $this->actingAs($principal)
            ->postJson('/principal/student-care/volunteers', [
                'student_name' => 'خالد الدوسري',
                'activity_title' => 'تنظيم مبادرة التشجير المدرسي',
                'hours' => 40,
                'activity_date' => '2026-12-08',
            ])
            ->assertCreated();
        $this->assertStringStartsWith("VOL-{$school->id}-", $volRes->json('volunteer.certificate_code'));

        // 2. Clinic health record
        $healthRes = $this->actingAs($principal)
            ->postJson('/principal/student-care/health', [
                'student_name' => 'سعد القحطاني',
                'condition_name' => 'ربو تحسسي',
                'severity' => HealthConditionSeverity::HIGH->value,
                'emergency_phone' => '0551234567',
            ])
            ->assertCreated();

        // 3. Special Education IEP
        $iepRes = $this->actingAs($principal)
            ->postJson('/principal/student-care/ieps', [
                'student_name' => 'فهد الحربي',
                'support_category' => 'صعوبات تعلم',
                'individual_goals' => 'تحسين مهارة القراءة الجهرية بنسبة 30%',
                'progress_pct' => 50,
                'status' => IepPlanStatus::ACTIVE->value,
            ])
            ->assertCreated();

        $data = $this->actingAs($principal)->getJson('/principal/student-care/data')->assertOk();
        $this->assertEquals(40, $data->json('summary.total_volunteer_hours'));
        $this->assertEquals(1, $data->json('summary.completed_40h_students'));
        $this->assertEquals(1, $data->json('summary.critical_health_cases'));
        $this->assertEquals(1, $data->json('summary.active_ieps'));

        $this->actingAs($principal)->deleteJson('/principal/student-care/volunteers/'.$volRes->json('volunteer.id'))->assertOk();
        $this->actingAs($principal)->deleteJson('/principal/student-care/health/'.$healthRes->json('health.id'))->assertOk();
        $this->actingAs($principal)->deleteJson('/principal/student-care/ieps/'.$iepRes->json('iep.id'))->assertOk();
    }

    public function test_principal_can_view_18_platforms_and_manage_vision_2030_initiatives(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/platforms-hub')->assertOk();

        $initRes = $this->actingAs($principal)
            ->postJson('/principal/platforms-hub/initiatives', [
                'pillar' => 'المدرسة الخضراء والاستدامة 2030',
                'title' => 'مبادرة إعادة التدوير وتقليل الورق',
                'progress_pct' => 75,
                'status' => InitiativeStatus::ACTIVE->value,
            ])
            ->assertCreated();

        $this->actingAs($principal)
            ->getJson('/principal/platforms-hub/initiatives')
            ->assertOk()
            ->assertJsonCount(1, 'initiatives');

        $this->actingAs($principal)
            ->deleteJson('/principal/platforms-hub/initiatives/'.$initRes->json('initiative.id'))
            ->assertOk();
    }
}
