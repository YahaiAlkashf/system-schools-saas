<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VicePrincipalAccessTest extends TestCase
{
    use RefreshDatabase;

    private function createVicePrincipal(School $school, string $track = 'الشؤون التعليمية'): User
    {
        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL->value,
            'password' => Hash::make('password123'),
        ]);

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => $track,
        ]);

        return $user;
    }

    public function test_vice_principal_login_redirects_to_vp_dashboard_and_loads_stats(): void
    {
        $school = School::create(['name' => 'مدرسة سعد السهلي', 'is_active' => true]);
        $vp = $this->createVicePrincipal($school);

        Student::create([
            'school_id' => $school->id,
            'name' => 'طالب اختبار',
            'grade' => 'أول',
            'classroom' => 'أول / أ',
            'parent_phone' => '0501234567',
            'academic_year' => '1448هـ',
        ]);

        $this->post('/login', [
            'email' => $vp->email,
            'password' => 'password123',
        ])->assertRedirect('/vice-principal/dashboard');

        $this->actingAs($vp)
            ->get('/vice-principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Dashboard')
                ->where('stats.students_count', 1)
                ->where('auth.user.vice_principal.vp_track', 'الشؤون التعليمية')
            );
    }

    public function test_role_isolation_between_principal_and_vice_principal(): void
    {
        $school = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $vp = $this->createVicePrincipal($school);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
        ]);

        $this->actingAs($principal)
            ->get('/vice-principal/dashboard')
            ->assertForbidden();

        $this->actingAs($vp)
            ->get('/principal/dashboard')
            ->assertForbidden();
    }

    public function test_expired_school_kicks_out_vice_principal(): void
    {
        $school = School::create([
            'name' => 'مدرسة منتهية',
            'is_active' => true,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);
        $vp = $this->createVicePrincipal($school);

        $this->actingAs($vp)
            ->get('/vice-principal/dashboard')
            ->assertRedirect('/login')
            ->assertSessionHasErrors('email');

        $this->assertGuest();
        $this->assertFalse($school->fresh()->is_active);
    }
}
