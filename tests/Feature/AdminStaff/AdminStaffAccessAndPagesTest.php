<?php

namespace Tests\Feature\AdminStaff;

use App\Enums\UserRole;
use App\Models\AdministrativeStaff;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminStaffAccessAndPagesTest extends TestCase
{
    use RefreshDatabase;

    private function createAdminStaff(array $schoolOverrides = []): array
    {
        $school = School::create(array_merge([
            'name' => 'مدرسة التميز الإداري',
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ], $schoolOverrides));

        $adminUser = User::factory()->create([
            'role' => UserRole::ADMIN_STAFF,
            'school_id' => $school->id,
        ]);

        AdministrativeStaff::create([
            'school_id' => $school->id,
            'user_id' => $adminUser->id,
            'job_title' => 'مساعد إداري',
            'department' => 'الشؤون الإدارية والسكرتارية',
        ]);

        return [$school, $adminUser];
    }

    public function test_admin_staff_login_redirects_to_admin_staff_dashboard(): void
    {
        [, $adminUser] = $this->createAdminStaff();

        $this->post('/login', [
            'email' => $adminUser->email,
            'password' => 'password',
        ])->assertRedirect('/admin-staff/dashboard');
    }

    public function test_non_admin_staff_cannot_access_admin_staff_routes(): void
    {
        [$school] = $this->createAdminStaff();

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
        ]);

        $this->actingAs($principal)
            ->get('/admin-staff/dashboard')
            ->assertForbidden();
    }

    public function test_admin_staff_is_blocked_when_school_subscription_is_expired(): void
    {
        [, $adminUser] = $this->createAdminStaff([
            'subscription_ends_at' => now()->subDay(),
        ]);

        $this->actingAs($adminUser)
            ->get('/admin-staff/dashboard')
            ->assertRedirect('/login');
    }

    public function test_admin_staff_can_access_dashboard_directories_calendar_and_signature_settings(): void
    {
        [$school, $adminUser] = $this->createAdminStaff();

        Student::create([
            'school_id' => $school->id,
            'name' => 'عبدالرحمن فهد',
            'grade' => 'الأول المتوسط',
            'classroom' => 'أ',
            'academic_year' => '1447-1448',
            'parent_phone' => '0501234567',
        ]);

        $this->actingAs($adminUser)
            ->get('/admin-staff/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminStaff/Dashboard')
                ->where('stats.total_students', 1)
                ->where('stats.total_staff', 1)
            );

        $this->actingAs($adminUser)
            ->get('/admin-staff/directory/staff')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminStaff/StaffDirectory')
                ->has('staff', 1)
            );

        $this->actingAs($adminUser)
            ->get('/admin-staff/directory/students')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminStaff/StudentsDirectory')
                ->has('students', 1)
            );

        $this->actingAs($adminUser)
            ->get('/admin-staff/calendar')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('AdminStaff/Calendar'));

        $this->actingAs($adminUser)
            ->postJson('/admin-staff/calendar/events', [
                'title' => 'موعد جرد المستودع الفصلي',
                'start_date' => '2026-12-15',
                'term' => 1,
            ])
            ->assertCreated();

        $sig = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        $this->actingAs($adminUser)
            ->postJson('/admin-staff/settings/signature', ['signature_data' => $sig])
            ->assertOk();

        $this->assertSame($sig, $adminUser->fresh()->signature_data);

        $this->actingAs($adminUser)
            ->deleteJson('/admin-staff/settings/signature')
            ->assertOk();

        $this->assertNull($adminUser->fresh()->signature_data);
    }
}
