<?php

namespace Tests\Feature\Principal;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrincipalStaffClassificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_create_specialist_teachers_and_guard_with_unified_numbers(): void
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك للمنسوبين',
            'email' => 'staff-cls-' . uniqid() . '@example.test',
            'ministry_code' => '2099',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // 1. Principal creates Activity Leader (A) via teachers endpoint
        $this->actingAs($principal)
            ->postJson('/principal/staff/teachers', [
                'name' => 'أ. سلطان النشاط',
                'staff_type_code' => StaffTypeCode::A->value,
                'subject' => 'التربية البدنية',
                'email' => 'activity-' . uniqid() . '@example.test',
                'password' => 'secret123',
            ])
            ->assertCreated();

        $activityUser = User::where('school_id', $school->id)->where('staff_type_code', StaffTypeCode::A->value)->firstOrFail();
        $this->assertStringStartsWith('MIDRAK-SCH-2099-A-', (string) $activityUser->unified_staff_number);

        // Activity Leader can open Teacher Portal
        $this->actingAs($activityUser)->get('/teacher/dashboard')->assertOk();

        // 2. Principal creates School Guard (G) via admin-staff endpoint
        $this->actingAs($principal)
            ->postJson('/principal/staff/admin-staff', [
                'name' => 'خالد الأمن',
                'staff_type_code' => StaffTypeCode::G->value,
                'job_title' => 'حارس أمن مدرسي',
                'email' => 'guard-' . uniqid() . '@example.test',
                'password' => 'secret123',
            ])
            ->assertCreated();

        $guardUser = User::where('school_id', $school->id)->where('role', UserRole::GUARD->value)->firstOrFail();
        $this->assertEquals(StaffTypeCode::G, $guardUser->staff_type_code);
        $this->assertStringStartsWith('MIDRAK-SCH-2099-G-', (string) $guardUser->unified_staff_number);

        // Guard appears in Principal's admin-staff JSON listing and can access Guard Portal
        $this->actingAs($principal)
            ->getJson('/principal/staff/admin-staff')
            ->assertOk()
            ->assertJsonFragment([
                'staff_type_code' => 'G',
                'unified_staff_number' => $guardUser->unified_staff_number,
            ]);

        $this->actingAs($guardUser)->get('/guard/dashboard')->assertOk();
    }
}
