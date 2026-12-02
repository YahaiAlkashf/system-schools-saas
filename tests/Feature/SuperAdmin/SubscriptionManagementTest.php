<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\UserRole;
use App\Models\PlatformSetting;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SubscriptionManagementTest extends TestCase
{
    use RefreshDatabase;

    private function createSuperAdmin(): User
    {
        return User::factory()->create([
            'school_id' => null,
            'role' => UserRole::SUPER_ADMIN->value,
        ]);
    }

    public function test_super_admin_can_view_subscriptions_page_and_update_default_price(): void
    {
        $admin = $this->createSuperAdmin();
        School::create(['name' => 'مدرسة النور', 'is_active' => true, 'is_trial' => false]);

        $this->actingAs($admin)
            ->get('/super-admin/subscriptions')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('SuperAdmin/Subscriptions')
                ->where('initialData.default_annual_price', 1500)
                ->has('initialData.schools', 1)
            );

        $this->actingAs($admin)
            ->putJson('/super-admin/subscriptions/default-price', [
                'default_annual_price' => 2400,
            ])
            ->assertOk()
            ->assertJsonPath('data.default_annual_price', 2400);

        $this->assertEquals(2400.0, PlatformSetting::defaultAnnualPrice());
    }

    public function test_super_admin_can_update_school_subscription_renew_and_toggle(): void
    {
        $admin = $this->createSuperAdmin();
        $school = School::create([
            'name' => 'مدرسة الريادة',
            'is_active' => false,
            'is_trial' => false,
        ]);

        // Update price, dates, and activate
        $endsAt = now()->addMonths(6)->toDateString();
        $this->actingAs($admin)
            ->putJson("/super-admin/subscriptions/{$school->id}", [
                'subscription_price' => 3000,
                'subscription_starts_at' => now()->toDateString(),
                'subscription_ends_at' => $endsAt,
                'is_active' => true,
                'subscription_notes' => 'تم التحويل البنكي',
            ])
            ->assertOk();

        $school->refresh();
        $this->assertTrue($school->is_active);
        $this->assertEquals('3000.00', $school->subscription_price);
        $this->assertEquals($endsAt, $school->subscription_ends_at->toDateString());

        // Renew for 1 additional year
        $this->actingAs($admin)
            ->postJson("/super-admin/subscriptions/{$school->id}/renew")
            ->assertOk();

        $school->refresh();
        $this->assertEquals(now()->addMonths(6)->addYear()->toDateString(), $school->subscription_ends_at->toDateString());

        // Toggle off
        $this->actingAs($admin)
            ->patchJson("/super-admin/subscriptions/{$school->id}/toggle")
            ->assertOk();

        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_non_super_admin_cannot_access_subscriptions_page(): void
    {
        $school = School::create(['name' => 'مدرسة عادية', 'is_active' => true]);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
        ]);

        $this->actingAs($principal)
            ->get('/super-admin/subscriptions')
            ->assertForbidden();
    }
}
