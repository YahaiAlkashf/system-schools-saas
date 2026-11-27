<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrincipalMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_when_accessing_principal_dashboard(): void
    {
        $response = $this->get(route('principal.dashboard'));

        $response->assertRedirect(route('login'));
    }

    public function test_non_principal_users_get_403_forbidden(): void
    {
        $teacher = User::factory()->create(['role' => UserRole::TEACHER]);
        $superAdmin = User::factory()->superAdmin()->create();

        $this->actingAs($teacher)
            ->get(route('principal.dashboard'))
            ->assertForbidden();

        $this->actingAs($superAdmin)
            ->get(route('principal.dashboard'))
            ->assertForbidden();

        $this->actingAs($teacher)
            ->get(route('principal.staff.vice-principals'))
            ->assertForbidden();
    }

    public function test_principal_can_access_principal_dashboard_and_staff_pages(): void
    {
        $school = School::create(['name' => 'مدرسة سعد السهلي', 'is_active' => true]);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)->get(route('principal.dashboard'))->assertOk();
        $this->actingAs($principal)->get(route('principal.staff.vice-principals'))->assertOk();
        $this->actingAs($principal)->get(route('principal.staff.counselors'))->assertOk();
        $this->actingAs($principal)->get(route('principal.staff.admin-staff'))->assertOk();
        $this->actingAs($principal)->get(route('principal.staff.teachers'))->assertOk();
        $this->actingAs($principal)->get(route('principal.staff.students'))->assertOk();
    }

    public function test_principal_is_redirected_to_principal_dashboard_upon_login(): void
    {
        $school = School::create(['name' => 'مدرسة سعد السهلي', 'is_active' => true]);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $response = $this->post('/login', [
            'email' => $principal->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($principal);
        $response->assertRedirect(route('principal.dashboard', absolute: false));
    }

    public function test_principal_is_redirected_when_accessing_regular_dashboard(): void
    {
        $school = School::create(['name' => 'مدرسة سعد السهلي', 'is_active' => true]);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get(route('dashboard'))
            ->assertRedirect(route('principal.dashboard'));
    }
}
