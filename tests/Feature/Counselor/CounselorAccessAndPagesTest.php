<?php

namespace Tests\Feature\Counselor;

use App\Enums\UserRole;
use App\Models\Counselor;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CounselorAccessAndPagesTest extends TestCase
{
    use RefreshDatabase;

    private function createCounselor(array $schoolOverrides = []): array
    {
        $school = School::create(array_merge([
            'name' => 'مدرسة التميز النموذجية',
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ], $schoolOverrides));

        $counselorUser = User::factory()->create([
            'role' => UserRole::COUNSELOR,
            'school_id' => $school->id,
        ]);

        Counselor::create([
            'school_id' => $school->id,
            'user_id' => $counselorUser->id,
            'specialty' => 'التوجيه والإرشاد الطلابي',
        ]);

        return [$school, $counselorUser];
    }

    public function test_counselor_login_redirects_to_counselor_dashboard(): void
    {
        [, $counselor] = $this->createCounselor();

        $this->post('/login', [
            'email' => $counselor->email,
            'password' => 'password',
        ])->assertRedirect('/counselor/dashboard');
    }

    public function test_non_counselor_cannot_access_counselor_routes(): void
    {
        [$school] = $this->createCounselor();

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
        ]);

        $this->actingAs($principal)
            ->get('/counselor/dashboard')
            ->assertForbidden();
    }

    public function test_counselor_is_blocked_when_school_subscription_is_expired(): void
    {
        [, $counselor] = $this->createCounselor([
            'subscription_ends_at' => now()->subDay(),
        ]);

        $this->actingAs($counselor)
            ->get('/counselor/dashboard')
            ->assertRedirect('/login');
    }

    public function test_counselor_can_access_dashboard_students_calendar_and_signature_settings(): void
    {
        [$school, $counselor] = $this->createCounselor();

        Student::create([
            'school_id' => $school->id,
            'name' => 'خالد سعد',
            'grade' => 'الأول المتوسط',
            'classroom' => 'أ',
            'academic_year' => '1447-1448',
            'parent_phone' => '0501234567',
            'health_status' => 'ربو خفيف',
        ]);

        $this->actingAs($counselor)
            ->get('/counselor/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Counselor/Dashboard')
                ->where('stats.total_students', 1)
                ->where('stats.health_alerts_count', 1)
            );

        $this->actingAs($counselor)
            ->get('/counselor/students')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Counselor/Students')
                ->has('students', 1)
            );

        $this->actingAs($counselor)
            ->get('/counselor/calendar')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Counselor/Calendar'));

        $this->actingAs($counselor)
            ->postJson('/counselor/calendar/events', [
                'title' => 'الأسبوع التمهيدي للطلاب المستجدين',
                'start_date' => '2026-12-10',
                'term' => 1,
            ])
            ->assertCreated();

        $sig = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        $this->actingAs($counselor)
            ->postJson('/counselor/settings/signature', ['signature_data' => $sig])
            ->assertOk();

        $this->assertSame($sig, $counselor->fresh()->signature_data);

        $this->actingAs($counselor)
            ->deleteJson('/counselor/settings/signature')
            ->assertOk();

        $this->assertNull($counselor->fresh()->signature_data);
    }
}
