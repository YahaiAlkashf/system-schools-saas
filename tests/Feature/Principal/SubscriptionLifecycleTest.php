<?php

namespace Tests\Feature\Principal;

use App\Enums\BillingCycle;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\Student;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SubscriptionLifecycleTest extends TestCase
{
    use RefreshDatabase;

    private function createPlans(): array
    {
        $basic = SubscriptionPlan::create([
            'name' => 'الباقة الأساسية',
            'price' => 1000,
            'billing_cycle' => BillingCycle::ANNUAL,
            'max_students' => 100,
            'ai_monthly_limit' => 50,
            'allowed_toolkit_keys' => ['leadership'],
            'is_active' => true,
            'is_public' => true,
        ]);

        $pro = SubscriptionPlan::create([
            'name' => 'الباقة الاحترافية',
            'price' => 2500,
            'billing_cycle' => BillingCycle::ANNUAL,
            'max_students' => 200,
            'ai_monthly_limit' => 200,
            'allowed_toolkit_keys' => ['leadership', 'smart_teacher'],
            'is_active' => true,
            'is_public' => true,
        ]);

        return [$basic, $pro];
    }

    public function test_principal_can_schedule_and_cancel_downgrade_without_losing_data(): void
    {
        [$basic, $pro] = $this->createPlans();

        $school = School::create([
            'name' => 'مدرسة الاختبار',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
            'subscription_plan_id' => $pro->id,
            'subscription_price' => 2500,
            'subscription_starts_at' => now()->subMonth()->toDateString(),
            'subscription_ends_at' => now()->addMonths(11)->toDateString(),
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // Schedule downgrade to basic plan
        $this->actingAs($principal)
            ->postJson('/subscribe/schedule-downgrade', ['subscription_plan_id' => $basic->id])
            ->assertOk()
            ->assertJsonPath('scheduled_plan_id', $basic->id);

        $school->refresh();
        $this->assertSame($pro->id, $school->subscription_plan_id); // Still on pro until period end
        $this->assertSame($basic->id, $school->scheduled_plan_id);

        // Cancel scheduled downgrade
        $this->actingAs($principal)
            ->deleteJson('/subscribe/schedule-downgrade')
            ->assertOk();

        $this->assertNull($school->fresh()->scheduled_plan_id);
    }

    public function test_expired_principal_can_access_42_day_grace_portal_and_export_zip_while_vp_is_blocked(): void
    {
        [$basic] = $this->createPlans();

        $school = School::create([
            'name' => 'مدرسة منتهية ضمن المهلة',
            'stage' => 'متوسط',
            'city' => 'جدة',
            'is_active' => false,
            'subscription_plan_id' => $basic->id,
            'subscription_starts_at' => now()->subYear()->toDateString(),
            'subscription_ends_at' => now()->subDays(10)->toDateString(), // 32 days left in 42-day grace period
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);

        Student::create([
            'school_id' => $school->id,
            'academic_year' => '1447-1448',
            'name' => 'طالب للتصدير',
            'grade' => 'أول متوسط',
            'classroom' => 'أ',
            'parent_phone' => '0551234567',
        ]);

        // Principal hitting dashboard is redirected to grace portal (NOT logged out)
        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertRedirect(route('principal.subscription-expired.show'));

        // Principal can view grace portal
        $this->actingAs($principal)
            ->get('/principal/subscription-expired')
            ->assertOk();

        // Principal can download ZIP archive
        $exportRes = $this->actingAs($principal)
            ->get('/principal/subscription-expired/export')
            ->assertOk();

        $this->assertStringContainsString('application/zip', (string) $exportRes->headers->get('content-type'));

        // Vice Principal is blocked / redirected to login
        $this->actingAs($vp)
            ->get('/vice-principal/dashboard')
            ->assertRedirect(route('login'));
    }

    public function test_purge_command_deletes_schools_past_42_days_and_keeps_schools_within_grace(): void
    {
        [$basic] = $this->createPlans();

        $withinGrace = School::create([
            'name' => 'مدرسة داخل المهلة',
            'stage' => 'ابتدائي',
            'city' => 'الرياض',
            'is_active' => false,
            'subscription_plan_id' => $basic->id,
            'subscription_ends_at' => now()->subDays(20)->toDateString(),
        ]);

        $pastGrace = School::create([
            'name' => 'مدرسة تجاوزت 42 يوم',
            'stage' => 'ابتدائي',
            'city' => 'الرياض',
            'is_active' => false,
            'subscription_plan_id' => $basic->id,
            'subscription_ends_at' => now()->subDays(45)->toDateString(),
        ]);

        Student::create(['school_id' => $withinGrace->id, 'academic_year' => '1447-1448', 'name' => 'طالب محفوظ', 'grade' => 'أول', 'classroom' => 'أ', 'parent_phone' => '0551111111']);
        Student::create(['school_id' => $pastGrace->id, 'academic_year' => '1447-1448', 'name' => 'طالب للحذف', 'grade' => 'أول', 'classroom' => 'أ', 'parent_phone' => '0552222222']);

        $this->artisan('schools:purge-expired-data')->assertSuccessful();

        $this->assertNull($withinGrace->fresh()->data_purged_at);
        $this->assertEquals(1, Student::where('school_id', $withinGrace->id)->count());

        $this->assertNotNull($pastGrace->fresh()->data_purged_at);
        $this->assertEquals(0, Student::where('school_id', $pastGrace->id)->count());
    }
}
