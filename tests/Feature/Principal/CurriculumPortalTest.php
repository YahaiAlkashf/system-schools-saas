<?php

namespace Tests\Feature\Principal;

use App\Enums\EducationTrackType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolCurriculumPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurriculumPortalTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة المناهج'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_view_seed_crud_and_export_curriculum_plans(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/curriculum-portal')->assertOk();

        $this->actingAs($principal)
            ->postJson('/principal/curriculum-portal/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 3);

        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/curriculum-portal', [
                'term' => 'الفصل الأول',
                'education_track' => EducationTrackType::PRIVATE->value,
                'stage' => 'المرحلة الثانوية',
                'grade_name' => 'ثاني ثانوي',
                'subject_name' => 'الفيزياء 2',
                'weeks' => [
                    ['week_no' => 1, 'topic' => 'الحركة الدورانية', 'completed' => true],
                    ['week_no' => 2, 'topic' => 'الزخم وحفظه', 'completed' => false],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('plan.completion_pct', 50);

        $planId = $storeRes->json('plan.id');

        $this->actingAs($principal)
            ->putJson("/principal/curriculum-portal/{$planId}", [
                'weeks' => [
                    ['week_no' => 1, 'topic' => 'الحركة الدورانية', 'completed' => true],
                    ['week_no' => 2, 'topic' => 'الزخم وحفظه', 'completed' => true],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('plan.completion_pct', 100);

        $this->actingAs($principal)->get('/principal/curriculum-portal/export')->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/curriculum-portal/{$planId}")->assertOk();
    }

    public function test_principal_cannot_modify_other_school_curriculum_plan(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $plan = SchoolCurriculumPlan::create([
            'school_id' => $schoolA->id,
            'term' => 'الفصل الأول',
            'education_track' => EducationTrackType::PUBLIC,
            'stage' => 'الثانوية',
            'grade_name' => 'أول ثانوي',
            'subject_name' => 'الكيمياء',
            'weeks' => [['week_no' => 1, 'topic' => 'المادة', 'completed' => false]],
        ]);

        $this->actingAs($principalB)->putJson("/principal/curriculum-portal/{$plan->id}", ['subject_name' => 'x'])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/curriculum-portal/{$plan->id}")->assertForbidden();
    }
}
