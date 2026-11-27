<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperAdminMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_when_accessing_super_admin_dashboard(): void
    {
        $response = $this->get(route('super-admin.dashboard'));

        $response->assertRedirect(route('login'));
    }

    public function test_non_super_admin_user_gets_403_forbidden(): void
    {
        $teacher = User::factory()->create([
            'role' => UserRole::TEACHER,
        ]);

        $response = $this->actingAs($teacher)->get(route('super-admin.dashboard'));

        $response->assertForbidden();
    }

    public function test_principal_user_gets_403_forbidden(): void
    {
        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
        ]);

        $response = $this->actingAs($principal)->get(route('super-admin.dashboard'));

        $response->assertForbidden();
    }

    public function test_super_admin_can_access_super_admin_dashboard(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();

        $response = $this->actingAs($superAdmin)->get(route('super-admin.dashboard'));

        $response->assertOk();
    }

    public function test_super_admin_is_redirected_to_super_admin_dashboard_upon_login(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();

        $response = $this->post('/login', [
            'email' => $superAdmin->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($superAdmin);
        $response->assertRedirect(route('super-admin.dashboard', absolute: false));
    }

    public function test_regular_user_is_redirected_to_default_dashboard_upon_login(): void
    {
        $regularUser = User::factory()->create([
            'role' => UserRole::TEACHER,
        ]);

        $response = $this->post('/login', [
            'email' => $regularUser->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($regularUser);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_super_admin_is_redirected_when_accessing_regular_dashboard(): void
    {
        $superAdmin = User::factory()->superAdmin()->create();

        $response = $this->actingAs($superAdmin)->get(route('dashboard'));

        $response->assertRedirect(route('super-admin.dashboard'));
    }
}
