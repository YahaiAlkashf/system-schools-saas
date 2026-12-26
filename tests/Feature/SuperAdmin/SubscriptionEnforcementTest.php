<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SubscriptionEnforcementTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_of_inactive_school_cannot_login_and_sees_subscription_ended_message(): void
    {
        $school = School::create([
            'name' => 'مدرسة غير مفعلة',
            'is_active' => false,
            'is_trial' => false,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $principal->email,
            'password' => 'password123',
        ])->assertSessionHasErrors([
            'email' => 'الاشتراك انتهى. يرجى التواصل مع إدارة المنصة لتجديد الاشتراك.',
        ]);

        $this->assertGuest();
    }

    public function test_user_of_expired_subscription_school_is_blocked_and_school_auto_deactivated(): void
    {
        $school = School::create([
            'name' => 'مدرسة منتهية الاشتراك',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $principal->email,
            'password' => 'password123',
        ])->assertSessionHasErrors([
            'email' => 'الاشتراك انتهى. يرجى التواصل مع إدارة المنصة لتجديد الاشتراك.',
        ]);

        $this->assertGuest();
        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_user_of_expired_trial_school_sees_trial_ended_message(): void
    {
        $school = School::create([
            'name' => 'مدرسة تجريبية منتهية',
            'is_active' => true,
            'is_trial' => true,
            'subscription_ends_at' => now()->subDays(2)->toDateString(),
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $principal->email,
            'password' => 'password123',
        ])->assertSessionHasErrors([
            'email' => 'انتهت فترة التجربة لهذا الحساب. يرجى التواصل مع إدارة المنصة للاشتراك.',
        ]);

        $this->assertGuest();
        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_logged_in_principal_is_redirected_to_grace_portal_when_school_expires(): void
    {
        $school = School::create([
            'name' => 'مدرسة منتهية أثناء الجلسة',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
        ]);

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertRedirect(route('principal.subscription-expired.show'));

        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_logged_in_student_is_kicked_out_when_school_expires(): void
    {
        $school = School::create([
            'name' => 'مدرسة طالب منتهية',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);

        $student = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::STUDENT->value,
        ]);

        $this->actingAs($student)
            ->get('/student/dashboard')
            ->assertRedirect('/login')
            ->assertSessionHasErrors('email');

        $this->assertGuest();
        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_expire_subscriptions_command_deactivates_only_expired_schools(): void
    {
        $expiredPaid = School::create([
            'name' => 'مدرسة اشتراك منتهي',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);

        $expiredTrial = School::create([
            'name' => 'مدرسة تجريبية منتهية',
            'is_active' => true,
            'is_trial' => true,
            'subscription_ends_at' => now()->subDays(3)->toDateString(),
        ]);

        $activeFuture = School::create([
            'name' => 'مدرسة نشطة',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => now()->addMonths(6)->toDateString(),
        ]);

        $activeNoDate = School::create([
            'name' => 'مدرسة بدون تاريخ انتهاء',
            'is_active' => true,
            'is_trial' => false,
            'subscription_ends_at' => null,
        ]);

        $this->artisan('schools:expire-subscriptions')
            ->assertSuccessful();

        $this->assertFalse($expiredPaid->fresh()->is_active);
        $this->assertFalse($expiredTrial->fresh()->is_active);
        $this->assertTrue($activeFuture->fresh()->is_active);
        $this->assertTrue($activeNoDate->fresh()->is_active);
    }
}
