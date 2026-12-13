<?php

namespace Tests\Feature\AdminStaff;

use App\Enums\AdminOperationalDomain;
use App\Enums\AdminOperationalTaskStatus;
use App\Enums\UserRole;
use App\Models\AdministrativeStaff;
use App\Models\AdminOperationalTask;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminOperationalTaskTest extends TestCase
{
    use RefreshDatabase;

    private function createAdminStaff(string $schoolName = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $adminUser = User::factory()->create([
            'role' => UserRole::ADMIN_STAFF,
            'school_id' => $school->id,
        ]);

        AdministrativeStaff::create([
            'school_id' => $school->id,
            'user_id' => $adminUser->id,
            'job_title' => 'مساعد إداري',
        ]);

        return [$school, $adminUser];
    }

    public function test_admin_staff_can_manage_operational_tasks_and_completion_rate(): void
    {
        [, $adminUser] = $this->createAdminStaff();

        $this->actingAs($adminUser)
            ->get('/admin-staff/operational-plan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminStaff/OperationalPlan')
                ->has('domains', 5)
            );

        $t1 = $this->actingAs($adminUser)->postJson('/admin-staff/operational-plan', [
            'domain' => AdminOperationalDomain::STAFF_ATTENDANCE->value,
            'term' => 1,
            'title' => 'توثيق سجل الدوام الشهري ورفعه لنظام فارس',
            'target_indicator' => '100% دقة قبل نهاية كل شهر',
            'evidence_summary' => 'كشف الحضور المعتمد من مدير المدرسة',
            'evidence_link' => 'https://drive.google.com/file/d/example',
        ])->assertCreated()->json('task.id');

        $t2 = $this->actingAs($adminUser)->postJson('/admin-staff/operational-plan', [
            'domain' => AdminOperationalDomain::DIGITAL_SYSTEMS->value,
            'term' => 1,
            'title' => 'تحديث بيانات الطلاب في نظام نور',
        ])->assertCreated()->json('task.id');

        // Mark first task completed -> 50% completion rate
        $this->actingAs($adminUser)
            ->putJson("/admin-staff/operational-plan/{$t1}", [
                'status' => AdminOperationalTaskStatus::COMPLETED->value,
            ])
            ->assertOk()
            ->assertJsonPath('task.status', AdminOperationalTaskStatus::COMPLETED->value);

        $this->assertNotNull(AdminOperationalTask::findOrFail($t1)->completed_at);

        $this->actingAs($adminUser)
            ->getJson('/admin-staff/operational-plan/records?term=1')
            ->assertOk()
            ->assertJsonPath('stats.total', 2)
            ->assertJsonPath('stats.completed', 1)
            ->assertJsonPath('stats.completion_rate', 50);

        $this->actingAs($adminUser)
            ->deleteJson("/admin-staff/operational-plan/{$t2}")
            ->assertOk();
    }

    public function test_admin_staff_cannot_modify_other_school_operational_tasks(): void
    {
        [, $adminA] = $this->createAdminStaff('مدرسة أ');
        [, $adminB] = $this->createAdminStaff('مدرسة ب');

        $taskB = $this->actingAs($adminB)->postJson('/admin-staff/operational-plan', [
            'domain' => AdminOperationalDomain::CUSTODY_MAINTENANCE->value,
            'term' => 1,
            'title' => 'جرد المستودع والعهد السنوي',
        ])->assertCreated()->json('task.id');

        $this->actingAs($adminA)
            ->putJson("/admin-staff/operational-plan/{$taskB}", [
                'status' => AdminOperationalTaskStatus::COMPLETED->value,
            ])
            ->assertForbidden();

        $this->actingAs($adminA)
            ->deleteJson("/admin-staff/operational-plan/{$taskB}")
            ->assertForbidden();
    }
}
