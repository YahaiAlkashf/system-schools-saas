<?php

namespace Tests\Feature\Principal;

use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use App\Services\ToolkitPermissionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase13ToolkitsTest extends TestCase
{
    use RefreshDatabase;

    private function makeSchool(): School
    {
        return School::create([
            'name' => 'مدرسة مِدراك للحقائب',
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);
    }

    public function test_principal_can_open_close_and_delegate_toolkits_with_enforcement(): void
    {
        $schoolA = $this->makeSchool();
        $schoolB = $this->makeSchool();

        $principalA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::PRINCIPAL,
        ]);
        $vpA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);
        $counselorA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::COUNSELOR,
        ]);
        $vpB = User::factory()->create([
            'school_id' => $schoolB->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);

        // 1. Non-principal cannot manage toolkits
        $this->actingAs($vpA)
            ->get('/principal/toolkits')
            ->assertForbidden();

        // 2. Principal views /principal/toolkits & lists 16 toolkits
        $this->actingAs($principalA)
            ->get('/principal/toolkits')
            ->assertOk();

        $this->actingAs($principalA)
            ->getJson('/principal/toolkits/data')
            ->assertOk()
            ->assertJsonPath('stats.total', 17)
            ->assertJsonPath('stats.enabled', 17);

        // Initially VP A can access /vice-principal/timetable (educational_affairs)
        $this->actingAs($vpA)
            ->get('/vice-principal/timetable')
            ->assertOk();

        // 3. Principal removes vice_principal from educational_affairs
        $this->actingAs($principalA)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, [
                'is_enabled' => true,
                'allowed_roles' => [UserRole::TEACHER->value],
                'allowed_user_ids' => [],
            ])
            ->assertOk();

        // VP A is now blocked (403) while VP B in School B is unaffected
        $this->actingAs($vpA)
            ->get('/vice-principal/timetable')
            ->assertForbidden();

        $this->actingAs($vpB)
            ->get('/vice-principal/timetable')
            ->assertOk();

        // Shared accessibleToolkits omits educational_affairs for VP A
        $service = app(ToolkitPermissionService::class);
        $this->assertNotContains(SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, $service->accessibleKeysForUser($vpA));

        // 4. Principal delegates educational_affairs specifically to VP A by user ID
        $this->actingAs($principalA)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, [
                'is_enabled' => true,
                'allowed_roles' => [UserRole::TEACHER->value],
                'allowed_user_ids' => [$vpA->id],
            ])
            ->assertOk();

        $this->actingAs($vpA)
            ->get('/vice-principal/timetable')
            ->assertOk();

        // 5. Principal closes counseling_guidance school-wide -> counselor gets 403
        $this->actingAs($principalA)
            ->putJson('/principal/toolkits/' . SchoolToolkitKey::COUNSELING_GUIDANCE->value, [
                'is_enabled' => false,
                'allowed_roles' => [UserRole::COUNSELOR->value],
                'allowed_user_ids' => [],
            ])
            ->assertOk();

        $this->actingAs($counselorA)
            ->get('/counselor/cases')
            ->assertForbidden();

        // 6. Reset defaults restores access
        $this->actingAs($principalA)
            ->postJson('/principal/toolkits/reset-defaults')
            ->assertOk();

        $this->actingAs($counselorA)
            ->get('/counselor/cases')
            ->assertOk();
    }

    public function test_principal_routes_enforce_plan_snapshot_toolkits_and_allow_core_pages(): void
    {
        $school = School::create([
            'name' => 'مدرسة باقة محدودة',
            'email' => 'limited-' . uniqid() . '@example.test',
            'is_active' => true,
            'subscription_plan_snapshot' => [
                'name' => 'باقة أساسية',
                'allowed_toolkit_keys' => [
                    SchoolToolkitKey::LEADERSHIP->value,
                    SchoolToolkitKey::QUALITY_EVALUATION->value,
                    SchoolToolkitKey::STUDENT_FAMILY_PORTAL->value,
                ],
            ],
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // Core pages always accessible
        $this->actingAs($principal)->get('/principal/dashboard')->assertOk();
        $this->actingAs($principal)->get('/principal/toolkits')->assertOk();
        $this->actingAs($principal)->get('/principal/calendar')->assertOk();

        // Included toolkits are accessible (leadership + quality_evaluation + student_family_portal)
        $this->actingAs($principal)->get('/principal/daily-operations')->assertOk();
        $this->actingAs($principal)->get('/principal/excellence')->assertOk();
        $this->actingAs($principal)->get('/principal/evidence-matrix')->assertOk();
        $this->actingAs($principal)->get('/principal/whatsapp')->assertOk();

        // Excluded toolkits return 403 even for Principal
        $this->actingAs($principal)->get('/principal/timetable')->assertForbidden();
        $this->actingAs($principal)->get('/principal/smart-exams')->assertForbidden();
        $this->actingAs($principal)->get('/principal/school-fund-axes')->assertForbidden();
        $this->actingAs($principal)->get('/principal/custom-forms')->assertForbidden();

        // Accessible toolkits list matches plan snapshot
        $accessible = app(ToolkitPermissionService::class)->accessibleKeysForUser($principal);
        $this->assertEqualsCanonicalizing(
            [
                SchoolToolkitKey::LEADERSHIP->value,
                SchoolToolkitKey::QUALITY_EVALUATION->value,
                SchoolToolkitKey::STUDENT_FAMILY_PORTAL->value,
            ],
            $accessible
        );
    }

    public function test_legacy_12_toolkit_snapshot_with_admin_services_expands_automatically(): void
    {
        $school = School::create([
            'name' => 'مدرسة باقة قديمة',
            'email' => 'legacy-' . uniqid() . '@example.test',
            'is_active' => true,
            'subscription_plan_snapshot' => [
                'name' => 'باقة شاملة قديمة',
                'allowed_toolkit_keys' => [
                    'leadership',
                    'educational_affairs',
                    'school_finance_facilities',
                    'special_ed_gifted',
                    'admin_services',
                ],
            ],
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $accessible = app(ToolkitPermissionService::class)->accessibleKeysForUser($principal);
        $this->assertContains(SchoolToolkitKey::QUALITY_EVALUATION->value, $accessible);
        $this->assertContains(SchoolToolkitKey::EXAMS_ASSESSMENT->value, $accessible);
        $this->assertContains(SchoolToolkitKey::SAFETY_SECURITY->value, $accessible);
        $this->assertContains(SchoolToolkitKey::SCHOOL_ENVIRONMENT->value, $accessible);
        $this->assertContains(SchoolToolkitKey::SCHOOL_HEALTH->value, $accessible);
        $this->assertNotContains('admin_services', $accessible);
    }
}
