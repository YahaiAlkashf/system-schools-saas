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

        // 2. Principal views /principal/toolkits & lists 12 toolkits
        $this->actingAs($principalA)
            ->get('/principal/toolkits')
            ->assertOk();

        $this->actingAs($principalA)
            ->getJson('/principal/toolkits/data')
            ->assertOk()
            ->assertJsonPath('stats.total', 12)
            ->assertJsonPath('stats.enabled', 12);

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
}
