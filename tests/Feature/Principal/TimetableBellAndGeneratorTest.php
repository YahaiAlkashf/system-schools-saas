<?php

namespace Tests\Feature\Principal;

use App\Enums\CurriculumStagePlan;
use App\Enums\TimetableSeason;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolBellSchedule;
use App\Models\SchoolClassroom;
use App\Models\Teacher;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TimetableBellAndGeneratorTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithClassroomsAndTeachers(): array
    {
        $school = School::create([
            'name' => 'مدرسة التميز',
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
        ]);

        SchoolClassroom::create([
            'school_id' => $school->id,
            'name' => 'أول متوسط / أ',
            'grade' => 'الأول المتوسط',
            'periods_per_day' => 7,
        ]);

        SchoolClassroom::create([
            'school_id' => $school->id,
            'name' => 'أول متوسط / ب',
            'grade' => 'الأول المتوسط',
            'periods_per_day' => 7,
        ]);

        foreach (['الرياضيات', 'العلوم', 'لغتي الخالدة', 'اللغة الإنجليزية', 'الدراسات الإسلامية'] as $subj) {
            $tUser = User::factory()->create([
                'role' => UserRole::TEACHER,
                'school_id' => $school->id,
            ]);
            Teacher::create([
                'school_id' => $school->id,
                'user_id' => $tUser->id,
                'subject' => $subj,
                'weekly_quota' => 24,
            ]);
        }

        return [$school, $principal];
    }

    public function test_principal_can_save_winter_and_summer_bell_schedule(): void
    {
        [$school, $principal] = $this->createPrincipalWithClassroomsAndTeachers();

        $res = $this->actingAs($principal)->postJson('/principal/timetable/bell-schedule', [
            'season' => TimetableSeason::WINTER->value,
            'assembly_time' => '07:15',
            'first_period_time' => '07:30',
            'period_minutes' => 45,
            'break_after_period' => 3,
            'break_minutes' => 25,
            'periods_per_day' => 7,
        ]);

        $res->assertOk()
            ->assertJsonPath('data.bell_schedule.season', TimetableSeason::WINTER->value)
            ->assertJsonPath('data.bell_schedule.assembly_time', '07:15')
            ->assertJsonCount(7, 'data.bell_schedule.periods');

        $record = SchoolBellSchedule::where('school_id', $school->id)->firstOrFail();
        $this->assertSame(TimetableSeason::WINTER, $record->season);
        $this->assertSame('07:30', $record->periods_json[0]['start']);
        $this->assertSame('08:15', $record->periods_json[0]['end']);
        $this->assertArrayHasKey('break_after', $record->periods_json[2]);
    }

    public function test_auto_generator_builds_conflict_free_timetable_for_all_classrooms(): void
    {
        [$school, $principal] = $this->createPrincipalWithClassroomsAndTeachers();

        $res = $this->actingAs($principal)->postJson('/principal/timetable/auto-generate', [
            'stage_plan' => CurriculumStagePlan::MIDDLE->value,
            'replace_existing' => true,
        ]);

        $res->assertOk()
            ->assertJsonPath('summary.classrooms_count', 2)
            ->assertJsonPath('summary.conflicts', 0);

        $placed = $res->json('summary.placed');
        $this->assertGreaterThan(0, $placed);

        // Verify zero teacher conflicts across the entire school
        $entries = TimetableEntry::where('school_id', $school->id)
            ->whereNotNull('teacher_user_id')
            ->get();

        $seen = [];
        foreach ($entries as $entry) {
            $slotKey = "{$entry->day_of_week}-{$entry->period_number}-{$entry->teacher_user_id}";
            $this->assertArrayNotHasKey($slotKey, $seen, "Conflict detected for slot {$slotKey}");
            $seen[$slotKey] = true;
        }
    }
}
