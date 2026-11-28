<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\OperationalPlan;
use App\Models\School;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OperationalPlanTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_defaults_endpoint_returns_school_teachers_with_extended_profile_fields(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        // Add teacher via TeacherController with new fields
        $this->actingAs($principal)->postJson('/principal/staff/teachers', [
            'name' => 'أحمد النعمي',
            'subject' => 'رياضيات',
            'national_id' => '1055947506',
            'job_title' => 'معلم متقدم',
            'current_work' => 'معلم',
            'specialty' => 'رياضيات',
            'qualification_date' => '1425',
            'professional_license' => 'نعم',
            'email' => 'ahmad@school.test',
            'phone' => '0501234567',
            'password' => 'secret123',
        ])->assertStatus(201);

        $res = $this->actingAs($principal)
            ->getJson('/principal/planning-governance/operational-plan/defaults')
            ->assertOk()
            ->assertJsonPath('teachersCount', 1)
            ->assertJsonPath('teachers.0.name', 'أحمد النعمي')
            ->assertJsonPath('teachers.0.civilId', '1055947506')
            ->assertJsonPath('teachers.0.specialty', 'رياضيات')
            ->assertJsonPath('teachers.0.qualificationDate', '1425')
            ->assertJsonPath('teachers.0.license', 'نعم');

        $this->assertCount(1, $res->json('teachers'));
    }

    public function test_principal_can_create_update_list_and_delete_operational_plan(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $storeRes = $this->actingAs($principal)->postJson('/principal/planning-governance/operational-plan', [
            'academic_year' => '1448',
            'title' => 'الخطة التشغيلية للعام الدراسي 1448هـ',
            'status' => 'draft',
            'school_info' => ['schoolName' => $school->name, 'principalName' => $principal->name],
            'teachers' => [['id' => 't1', 'name' => 'معلم 1', 'civilId' => '1011223344']],
            'goals' => [
                [
                    'id' => 'g1',
                    'axisKey' => 'leadership',
                    'operationalGoal' => 'تعزيز القيم',
                    'programs' => [
                        ['id' => 'p1', 'name' => 'برنامج 1'],
                        ['id' => 'p2', 'name' => 'برنامج 2'],
                    ],
                ],
            ],
        ]);

        $storeRes->assertStatus(201)
            ->assertJsonPath('plan.status', 'draft')
            ->assertJsonPath('plan.goalsCount', 1)
            ->assertJsonPath('plan.programsCount', 2)
            ->assertJsonPath('plan.approvedAt', null);

        $planId = $storeRes->json('plan.id');

        // Approve on update
        $updateRes = $this->actingAs($principal)->putJson("/principal/planning-governance/operational-plan/{$planId}", [
            'academic_year' => '1448',
            'title' => 'الخطة التشغيلية المعتمدة 1448هـ',
            'status' => 'approved',
            'goals' => [
                ['id' => 'g1', 'axisKey' => 'leadership', 'programs' => [['id' => 'p1', 'name' => 'برنامج 1']]],
            ],
        ]);

        $updateRes->assertOk()
            ->assertJsonPath('plan.status', 'approved')
            ->assertJsonPath('plan.programsCount', 1);

        $this->assertNotNull($updateRes->json('plan.approvedAt'));

        // List with filter
        $this->actingAs($principal)
            ->getJson('/principal/planning-governance/operational-plan?status=approved&search=1448')
            ->assertOk()
            ->assertJsonPath('counts.all', 1)
            ->assertJsonPath('counts.approved', 1)
            ->assertJsonCount(1, 'plans');

        // Soft delete
        $this->actingAs($principal)
            ->deleteJson("/principal/planning-governance/operational-plan/{$planId}")
            ->assertOk();

        $this->assertSoftDeleted('operational_plans', ['id' => $planId]);
    }

    public function test_principal_cannot_access_other_school_operational_plan(): void
    {
        [$schoolA, $principalA] = $this->createPrincipalWithSchool('مدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('مدرسة ب');

        $planA = OperationalPlan::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'academic_year' => '1448',
            'title' => 'خطة مدرسة أ',
            'status' => 'draft',
        ]);

        $this->actingAs($principalB)
            ->getJson('/principal/planning-governance/operational-plan')
            ->assertOk()
            ->assertJsonCount(0, 'plans');

        $this->actingAs($principalB)->getJson("/principal/planning-governance/operational-plan/{$planA->id}")->assertForbidden();
        $this->actingAs($principalB)->putJson("/principal/planning-governance/operational-plan/{$planA->id}", [
            'academic_year' => '1448',
            'title' => 'تعديل غير مصرح',
            'status' => 'draft',
        ])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/planning-governance/operational-plan/{$planA->id}")->assertForbidden();
    }
}
