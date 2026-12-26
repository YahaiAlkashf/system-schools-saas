<?php

namespace Tests\Feature\Principal;

use App\Enums\CurriculumStagePlan;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Teacher;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AiTimetableTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_suggest_and_apply_ai_timetable_with_notes(): void
    {
        $school = School::create([
            'name' => 'مدرسة الجدول الذكي',
            'stage' => 'متوسط',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $classroom = SchoolClassroom::create([
            'school_id' => $school->id,
            'name' => 'أول متوسط / أ',
            'grade' => 'أول متوسط',
            'periods_per_day' => 6,
        ]);

        $teacherUser = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أ. أحمد السالم',
        ]);

        Teacher::create([
            'school_id' => $school->id,
            'user_id' => $teacherUser->id,
            'subject' => 'الرياضيات',
            'weekly_quota' => 24,
        ]);

        // Suggest AI timetable with custom notes
        $suggestRes = $this->actingAs($principal)->postJson('/principal/timetable/ai-suggest', [
            'stage_plan' => CurriculumStagePlan::MIDDLE->value,
            'notes' => 'الرياضيات في الحصص الأولى فقط',
            'replace_existing' => true,
        ])->assertOk();

        $entries = $suggestRes->json('proposal.entries');
        $this->assertNotEmpty($entries);
        $this->assertSame(0, $suggestRes->json('proposal.stats.conflicts'));
        $this->assertNotEmpty($suggestRes->json('proposal.summary'));

        // Apply proposed entries
        $applyRes = $this->actingAs($principal)->postJson('/principal/timetable/ai-apply', [
            'entries' => array_map(fn ($e) => [
                'classroom_id' => $e['classroom_id'],
                'day_of_week' => $e['day_of_week'],
                'period_number' => $e['period_number'],
                'subject' => $e['subject'],
                'teacher_user_id' => $e['teacher_user_id'],
            ], $entries),
            'replace_existing' => true,
        ])->assertOk();

        $this->assertGreaterThan(0, $applyRes->json('applied.saved'));
        $this->assertSame(
            $applyRes->json('applied.saved'),
            TimetableEntry::where('school_id', $school->id)->where('classroom_id', $classroom->id)->count()
        );
    }
}
