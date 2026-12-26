<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TimetableTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $name,
            'stage' => 'ابتدائي',
            'city' => 'الرياض',
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL->value,
        ]);

        return [$school, $principal];
    }

    private function createTeacher(School $school, string $name, string $subject = 'الرياضيات', int $quota = 24): User
    {
        $user = User::factory()->create([
            'school_id' => $school->id,
            'name' => $name,
            'role' => UserRole::TEACHER->value,
        ]);

        Teacher::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'subject' => $subject,
            'weekly_quota' => $quota,
        ]);

        return $user;
    }

    public function test_principal_can_view_timetable_page(): void
    {
        [, $principal] = $this->createPrincipalWithSchool('مدرسة سعد السهلي');

        $this->actingAs($principal)
            ->get('/principal/timetable')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Principal/Timetable')
                ->where('schoolName', 'مدرسة سعد السهلي')
                ->has('initialData.classrooms')
                ->has('initialData.teachers')
                ->has('initialData.entries')
                ->has('initialData.waitings')
            );
    }

    public function test_principal_can_sync_classrooms_from_students_and_crud_classrooms(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        Student::create([
            'school_id' => $school->id,
            'name' => 'أحمد محمد',
            'grade' => 'الأول الابتدائي',
            'classroom' => 'أول / أ',
            'parent_phone' => '0501234561',
            'academic_year' => '1448هـ',
        ]);
        Student::create([
            'school_id' => $school->id,
            'name' => 'خالد سعد',
            'grade' => 'الأول الابتدائي',
            'classroom' => 'أول / أ',
            'parent_phone' => '0501234562',
            'academic_year' => '1448هـ',
        ]);
        Student::create([
            'school_id' => $school->id,
            'name' => 'فهد علي',
            'grade' => 'الثاني الابتدائي',
            'classroom' => 'ثاني / ب',
            'parent_phone' => '0501234563',
            'academic_year' => '1448هـ',
        ]);

        $this->actingAs($principal)
            ->postJson('/principal/timetable/classrooms/sync-from-students')
            ->assertOk()
            ->assertJsonCount(2, 'data.classrooms');

        $this->assertDatabaseHas('school_classrooms', [
            'school_id' => $school->id,
            'name' => 'أول / أ',
        ]);

        // Add manual classroom
        $this->actingAs($principal)
            ->postJson('/principal/timetable/classrooms', [
                'name' => 'ثالث / ج',
                'grade' => 'الثالث الابتدائي',
                'periods_per_day' => 6,
            ])
            ->assertCreated()
            ->assertJsonCount(3, 'data.classrooms');

        $classroom = SchoolClassroom::where('school_id', $school->id)->where('name', 'ثالث / ج')->firstOrFail();

        $this->actingAs($principal)
            ->deleteJson("/principal/timetable/classrooms/{$classroom->id}")
            ->assertOk()
            ->assertJsonCount(2, 'data.classrooms');
    }

    public function test_save_entry_prevents_teacher_time_conflict_and_allows_deletion(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();
        $teacher = $this->createTeacher($school, 'أ. عبدالله الشمري', 'الرياضيات');

        $classA = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);
        $classB = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / ب', 'periods_per_day' => 7]);

        // Assign teacher to classA on Sunday period 1
        $this->actingAs($principal)
            ->postJson('/principal/timetable/entries', [
                'classroom_id' => $classA->id,
                'teacher_user_id' => $teacher->id,
                'day_of_week' => 0,
                'period_number' => 1,
                'subject' => 'الرياضيات',
            ])
            ->assertOk()
            ->assertJsonCount(1, 'data.entries');

        // Attempt to assign SAME teacher to classB on Sunday period 1 -> 422 conflict
        $this->actingAs($principal)
            ->postJson('/principal/timetable/entries', [
                'classroom_id' => $classB->id,
                'teacher_user_id' => $teacher->id,
                'day_of_week' => 0,
                'period_number' => 1,
                'subject' => 'الرياضيات',
            ])
            ->assertStatus(422)
            ->assertJsonFragment(['message' => 'تعارض في الجدول: المعلم (أ. عبدالله الشمري) لديه حصة في فصل (أول / أ) في نفس اليوم ونفس الحصة.']);

        // Delete entry
        $entry = TimetableEntry::where('school_id', $school->id)->firstOrFail();
        $this->actingAs($principal)
            ->deleteJson("/principal/timetable/entries/{$entry->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.entries');
    }

    public function test_smart_waiting_suggestions_sort_fairly_and_block_busy_substitutes(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $absentTeacher = $this->createTeacher($school, 'أ. الغائب', 'العلوم');
        $busyTeacher = $this->createTeacher($school, 'أ. المشغول', 'لغتي');
        $freeTeacherMoreWait = $this->createTeacher($school, 'أ. منتظر سابقاً', 'إنجليزي');
        $freeTeacherLeastWait = $this->createTeacher($school, 'أ. الأقل انتظاراً', 'حاسب');

        $classA = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);
        $classB = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / ب', 'periods_per_day' => 7]);

        // 2026-12-06 is Sunday (day_of_week = 0)
        $sundayDate = '2026-12-06';

        // Absent teacher teaches classA Sunday period 2
        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classA->id,
            'teacher_user_id' => $absentTeacher->id,
            'day_of_week' => 0,
            'period_number' => 2,
            'subject' => 'العلوم',
        ]);

        // Busy teacher teaches classB Sunday period 2
        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classB->id,
            'teacher_user_id' => $busyTeacher->id,
            'day_of_week' => 0,
            'period_number' => 2,
            'subject' => 'لغتي',
        ]);

        // Give $freeTeacherMoreWait a previous waiting assignment in the same month
        WaitingAssignment::create([
            'school_id' => $school->id,
            'waiting_date' => '2026-12-01',
            'day_of_week' => 2,
            'period_number' => 1,
            'classroom_id' => $classA->id,
            'absent_teacher_id' => $absentTeacher->id,
            'substitute_teacher_id' => $freeTeacherMoreWait->id,
            'subject' => 'العلوم',
        ]);

        // Fetch suggestions for absent teacher on Sunday 2026-12-06
        $resp = $this->actingAs($principal)
            ->getJson("/principal/timetable/waiting/suggestions?absent_teacher_id={$absentTeacher->id}&waiting_date={$sundayDate}")
            ->assertOk()
            ->assertJsonPath('is_weekend', false)
            ->assertJsonCount(1, 'slots');

        $availableIds = collect($resp->json('slots.0.available_teachers'))->pluck('id')->all();

        // Busy teacher must NOT be suggested; least-wait teacher must be ranked first
        $this->assertNotContains($busyTeacher->id, $availableIds);
        $this->assertSame([$freeTeacherLeastWait->id, $freeTeacherMoreWait->id], $availableIds);

        // Attempting to assign the busy teacher must fail with 422
        $this->actingAs($principal)
            ->postJson('/principal/timetable/waiting', [
                'waiting_date' => $sundayDate,
                'day_of_week' => 0,
                'period_number' => 2,
                'classroom_id' => $classA->id,
                'absent_teacher_id' => $absentTeacher->id,
                'substitute_teacher_id' => $busyTeacher->id,
                'subject' => 'العلوم',
            ])
            ->assertStatus(422);

        // Assigning the free teacher succeeds
        $this->actingAs($principal)
            ->postJson('/principal/timetable/waiting', [
                'waiting_date' => $sundayDate,
                'day_of_week' => 0,
                'period_number' => 2,
                'classroom_id' => $classA->id,
                'absent_teacher_id' => $absentTeacher->id,
                'substitute_teacher_id' => $freeTeacherLeastWait->id,
                'subject' => 'العلوم',
                'notes' => 'تم التنسيق',
            ])
            ->assertCreated()
            ->assertJsonCount(1, 'data.waitings');

        $waiting = WaitingAssignment::whereDate('waiting_date', $sundayDate)->firstOrFail();

        $this->actingAs($principal)
            ->deleteJson("/principal/timetable/waiting/{$waiting->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.waitings');
    }

    public function test_school_isolation_blocks_cross_school_modifications(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('مدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('مدرسة ب');

        $classA = SchoolClassroom::create(['school_id' => $schoolA->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);
        $entryA = TimetableEntry::create([
            'school_id' => $schoolA->id,
            'classroom_id' => $classA->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'الرياضيات',
        ]);

        $this->actingAs($principalB)
            ->deleteJson("/principal/timetable/classrooms/{$classA->id}")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/timetable/entries/{$entryA->id}")
            ->assertForbidden();
    }

    public function test_waiting_suggestions_prioritize_same_subject_and_enforce_weekly_cap_of_five(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool('مدرسة الانتظار الذكي');
        $absent = $this->createTeacher($school, 'أ. الغائب', 'الرياضيات');
        $sameSubject = $this->createTeacher($school, 'أ. معلم رياضيات متاح', 'الرياضيات');
        $otherSubject = $this->createTeacher($school, 'أ. معلم علوم متاح', 'العلوم');
        $cappedTeacher = $this->createTeacher($school, 'أ. بلغ الحد الأسبوعي', 'الرياضيات');

        $classA = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);

        // Absent teacher has Sunday period 1 (2026-12-27 is Sunday)
        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classA->id,
            'teacher_user_id' => $absent->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'الرياضيات',
        ]);

        // Give $cappedTeacher 5 waiting assignments in that same week (Monday..Wednesday)
        for ($i = 1; $i <= 5; $i++) {
            WaitingAssignment::create([
                'school_id' => $school->id,
                'waiting_date' => '2026-12-28', // Monday of same week
                'day_of_week' => 1,
                'period_number' => $i,
                'classroom_id' => $classA->id,
                'absent_teacher_id' => $absent->id,
                'substitute_teacher_id' => $cappedTeacher->id,
                'subject' => 'الرياضيات',
            ]);
        }

        // Default criteria: same subject first + exclude >= 5 weekly waitings
        $res = $this->actingAs($principal)
            ->getJson("/principal/timetable/waiting/suggestions?absent_teacher_id={$absent->id}&waiting_date=2026-12-27")
            ->assertOk();

        $availableIds = collect($res->json('slots.0.available_teachers'))->pluck('id')->all();
        $this->assertNotContains($cappedTeacher->id, $availableIds);
        $this->assertSame($sameSubject->id, $availableIds[0]);
        $this->assertSame(1, $res->json('slots.0.excluded_by_cap_count'));

        // Assigning capped teacher with cap enabled -> 422
        $this->actingAs($principal)->postJson('/principal/timetable/waiting', [
            'waiting_date' => '2026-12-27',
            'day_of_week' => 0,
            'period_number' => 1,
            'classroom_id' => $classA->id,
            'absent_teacher_id' => $absent->id,
            'substitute_teacher_id' => $cappedTeacher->id,
            'subject' => 'الرياضيات',
            'enforce_weekly_cap' => true,
            'max_weekly_waitings' => 5,
        ])->assertStatus(422);

        // Disabling weekly cap includes the capped teacher
        $resNoCap = $this->actingAs($principal)
            ->getJson("/principal/timetable/waiting/suggestions?absent_teacher_id={$absent->id}&waiting_date=2026-12-27&enforce_weekly_cap=0")
            ->assertOk();
        $this->assertContains($cappedTeacher->id, collect($resNoCap->json('slots.0.available_teachers'))->pluck('id')->all());
    }
}
