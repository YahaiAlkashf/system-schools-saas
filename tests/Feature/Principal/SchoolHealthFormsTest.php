<?php

namespace Tests\Feature\Principal;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolHealthFormsTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_16_ministry_school_health_forms_are_registered_correctly(): void
    {
        $healthForms = array_values(array_filter(
            SchoolFormKey::cases(),
            fn (SchoolFormKey $k) => $k->section() === 'school-health'
        ));

        $this->assertCount(16, $healthForms);
        $this->assertTrue(SchoolFormKey::SH_MT109_CHRONIC_DAILY_FOLLOWUP->isConfidential());
        $this->assertTrue(SchoolFormKey::SH_MS102_CHRONIC_CASES_REGISTRY->isConfidential());
        $this->assertTrue(SchoolFormKey::SH_MS103_INFECTIOUS_CASES_REGISTRY->isConfidential());
        $this->assertFalse(SchoolFormKey::SH_MT100_HEALTH_COUNSELOR_PLAN->isConfidential());
    }

    public function test_principal_can_access_school_health_page_and_create_official_form_record(): void
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك للصحة المدرسية',
            'email' => 'health-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // Page loads with 200 OK
        $this->actingAs($principal)
            ->get('/principal/school-health')
            ->assertOk();

        // Create a Ministry Health form record (م ت 100)
        $this->actingAs($principal)
            ->postJson('/principal/forms/records', [
                'form_key' => SchoolFormKey::SH_MT100_HEALTH_COUNSELOR_PLAN->value,
                'subject_name' => 'خطة الفصل الأول 1448هـ',
                'payload' => [
                    'plan_term' => 'العام الدراسي 1448هـ — الفصل الأول',
                    'students_count' => 420,
                ],
            ])
            ->assertCreated();

        // Disabling school_health toolkit blocks /principal/school-health
        $this->actingAs($principal)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::SCHOOL_HEALTH->value, [
                'is_enabled' => false,
                'allowed_roles' => [UserRole::COUNSELOR->value],
                'allowed_user_ids' => [],
            ])
            ->assertOk();

        $this->actingAs($principal)
            ->get('/principal/school-health')
            ->assertForbidden();
    }
}
