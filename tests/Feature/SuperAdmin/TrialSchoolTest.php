<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\UserRole;
use App\Models\IhsanCampaign;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TrialSchoolTest extends TestCase
{
    use RefreshDatabase;

    private function createSuperAdmin(): User
    {
        return User::factory()->create([
            'school_id' => null,
            'role' => UserRole::SUPER_ADMIN->value,
        ]);
    }

    public function test_super_admin_can_create_multiple_trial_schools_with_auto_demo_data_and_custom_principal(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->get('/super-admin/trials')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('SuperAdmin/Trials')
                ->has('initialData.trials', 0)
            );

        // Create 1st trial school using preset days (2 days)
        $this->actingAs($admin)
            ->postJson('/super-admin/trials', [
                'school_name' => 'مدرسة التجربة الأولى',
                'education_type' => 'government',
                'stage' => 'ابتدائي',
                'city' => 'الرياض',
                'principal_name' => 'أ. محمد التجريبي',
                'principal_email' => 'principal1@trial.test',
                'principal_password' => 'secret123',
                'principal_phone' => '0550001111',
                'trial_days' => 2,
            ])
            ->assertCreated()
            ->assertJsonCount(1, 'data.trials');

        $school1 = School::where('name', 'مدرسة التجربة الأولى')->firstOrFail();
        $this->assertTrue($school1->is_trial);
        $this->assertTrue($school1->is_active);
        $this->assertEquals(now()->addDays(2)->toDateString(), $school1->subscription_ends_at->toDateString());

        // Verify custom principal + seeded demo data
        $this->assertDatabaseHas('users', [
            'school_id' => $school1->id,
            'email' => 'principal1@trial.test',
            'role' => UserRole::PRINCIPAL->value,
        ]);
        $this->assertSame(6, User::where('school_id', $school1->id)->where('role', UserRole::TEACHER->value)->count());
        $this->assertSame(9, Student::where('school_id', $school1->id)->count());
        $this->assertSame(3, SchoolClassroom::where('school_id', $school1->id)->count());
        $this->assertSame(23, TimetableEntry::where('school_id', $school1->id)->count());
        $this->assertSame(1, IhsanCampaign::where('school_id', $school1->id)->count());

        // Create 2nd trial school using custom date -> must not collide on demo emails or receipts
        $customDate = now()->addDays(10)->toDateString();
        $this->actingAs($admin)
            ->postJson('/super-admin/trials', [
                'school_name' => 'مدرسة التجربة الثانية',
                'education_type' => 'private',
                'principal_name' => 'أ. خالد التجريبي',
                'principal_email' => 'principal2@trial.test',
                'principal_password' => 'secret123',
                'trial_ends_at' => $customDate,
            ])
            ->assertCreated()
            ->assertJsonCount(2, 'data.trials');

        $school2 = School::where('name', 'مدرسة التجربة الثانية')->firstOrFail();
        $this->assertEquals($customDate, $school2->subscription_ends_at->toDateString());
        $this->assertSame(9, Student::where('school_id', $school2->id)->count());
    }

    public function test_super_admin_can_extend_convert_and_delete_trial_schools(): void
    {
        $admin = $this->createSuperAdmin();

        $trial = School::create([
            'name' => 'مدرسة تجريبية للترقية',
            'is_active' => false,
            'is_trial' => true,
            'subscription_ends_at' => now()->subDay()->toDateString(),
        ]);

        // Extend by 5 days -> reactivates automatically
        $this->actingAs($admin)
            ->putJson("/super-admin/trials/{$trial->id}/extend", [
                'extend_days' => 5,
            ])
            ->assertOk();

        $trial->refresh();
        $this->assertTrue($trial->is_active);
        $this->assertEquals(now()->addDays(5)->toDateString(), $trial->subscription_ends_at->toDateString());

        // Convert to paid annual subscription
        $this->actingAs($admin)
            ->postJson("/super-admin/trials/{$trial->id}/convert", [
                'subscription_price' => 2200,
            ])
            ->assertOk()
            ->assertJsonCount(0, 'data.trials');

        $trial->refresh();
        $this->assertFalse($trial->is_trial);
        $this->assertTrue($trial->is_active);
        $this->assertEquals('2200.00', $trial->subscription_price);
        $this->assertEquals(now()->addYear()->toDateString(), $trial->subscription_ends_at->toDateString());

        // Create another trial and delete it
        $toDelete = School::create([
            'name' => 'مدرسة للحذف',
            'is_active' => true,
            'is_trial' => true,
            'subscription_ends_at' => now()->addDays(2)->toDateString(),
        ]);

        $this->actingAs($admin)
            ->deleteJson("/super-admin/trials/{$toDelete->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.trials');

        $this->assertDatabaseMissing('schools', ['id' => $toDelete->id]);
    }
}
