<?php

namespace Tests\Feature\Principal;

use App\Enums\DutySlotType;
use App\Enums\UserRole;
use App\Models\DailyDutySchedule;
use App\Models\School;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DailyDutyScheduleTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolWithStaff(string $name = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $name,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
        ]);

        $vp = User::factory()->create([
            'role' => UserRole::VICE_PRINCIPAL,
            'school_id' => $school->id,
        ]);

        VicePrincipal::create([
            'school_id' => $school->id,
            'user_id' => $vp->id,
            'vp_track' => 'educational',
            'is_active' => true,
        ]);

        $teachers = [];
        for ($i = 0; $i < 3; $i++) {
            $t = User::factory()->create([
                'role' => UserRole::TEACHER,
                'school_id' => $school->id,
            ]);
            Teacher::create([
                'school_id' => $school->id,
                'user_id' => $t->id,
                'subject' => 'الرياضيات',
            ]);
            $teachers[] = $t;
        }

        return [$school, $principal, $vp, $teachers];
    }

    public function test_principal_and_vp_can_add_auto_distribute_and_delete_daily_duties(): void
    {
        [$school, $principal, $vp, $teachers] = $this->createSchoolWithStaff();

        // Add manual duty
        $this->actingAs($principal)->postJson('/principal/timetable/duties', [
            'day_of_week' => 0,
            'slot_type' => DutySlotType::MORNING->value,
            'teacher_user_id' => $teachers[0]->id,
            'location' => 'البوابة الشمالية',
        ])->assertCreated();

        // Duplicate same teacher/day/slot rejected (422)
        $this->actingAs($principal)->postJson('/principal/timetable/duties', [
            'day_of_week' => 0,
            'slot_type' => DutySlotType::MORNING->value,
            'teacher_user_id' => $teachers[0]->id,
        ])->assertStatus(422);

        // Vice Principal runs fair auto-distribution (5 days x 3 slots = 15 duties)
        $this->actingAs($vp)
            ->postJson('/vice-principal/timetable/duties/auto-distribute')
            ->assertOk()
            ->assertJsonCount(15, 'data.daily_duties');

        $this->assertSame(15, DailyDutySchedule::where('school_id', $school->id)->count());

        // Delete one duty
        $firstDuty = DailyDutySchedule::where('school_id', $school->id)->firstOrFail();
        $this->actingAs($vp)
            ->deleteJson("/vice-principal/timetable/duties/{$firstDuty->id}")
            ->assertOk();

        $this->assertSame(14, DailyDutySchedule::where('school_id', $school->id)->count());
    }

    public function test_cross_school_duty_deletion_is_forbidden(): void
    {
        [, $principalA] = $this->createSchoolWithStaff('مدرسة أ');
        [$schoolB, $principalB, , $teachersB] = $this->createSchoolWithStaff('مدرسة ب');

        $this->actingAs($principalB)->postJson('/principal/timetable/duties', [
            'day_of_week' => 1,
            'slot_type' => DutySlotType::RECESS->value,
            'teacher_user_id' => $teachersB[0]->id,
        ])->assertCreated();

        $dutyB = DailyDutySchedule::where('school_id', $schoolB->id)->firstOrFail();

        $this->actingAs($principalA)
            ->deleteJson("/principal/timetable/duties/{$dutyB->id}")
            ->assertForbidden();
    }
}
