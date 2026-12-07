<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Teacher;
use App\Models\TeacherAbsence;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\VicePrincipal;
use App\Models\WaitingAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VicePrincipalTimetableTest extends TestCase
{
    use RefreshDatabase;

    private const SUNDAY = '2026-12-06';

    private function makeSchool(string $name = 'مدرسة الاختبار'): School
    {
        return School::create([
            'name' => $name,
            'stage' => 'الثانوية',
            'city' => 'جازان',
            'is_active' => true,
        ]);
    }

    private function makeVicePrincipal(School $school, VpTrack $track = VpTrack::EDUCATIONAL): User
    {
        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => $track,
            'job_number' => 'VP-TT-1',
        ]);

        return $user;
    }

    private function makeTeacher(School $school, string $name, string $subject = 'الرياضيات'): User
    {
        $user = User::factory()->create([
            'school_id' => $school->id,
            'name' => $name,
            'role' => UserRole::TEACHER,
        ]);

        Teacher::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'subject' => $subject,
            'weekly_quota' => 24,
        ]);

        return $user;
    }

    public function test_vice_principal_can_open_the_timetable_page(): void
    {
        $school = $this->makeSchool('مدرسة الوكيل');
        $vicePrincipal = $this->makeVicePrincipal($school);
        $this->makeTeacher($school, 'أ. سعد القحطاني');

        $this->actingAs($vicePrincipal)
            ->get('/vice-principal/timetable')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Timetable')
                ->where('schoolName', 'مدرسة الوكيل')
                ->where('baseUrl', '/vice-principal/timetable')
                ->has('initialData.classrooms')
                ->has('initialData.teachers')
                ->has('initialData.entries')
                ->has('initialData.waitings')
                ->has('initialData.absences')
                ->has('absenceTypes.absence')
                ->has('absenceTypes.lateness')
            );
    }

    public function test_teacher_roles_cannot_reach_the_vice_principal_timetable(): void
    {
        $school = $this->makeSchool();
        $teacher = $this->makeTeacher($school, 'أ. معلم');

        $this->actingAs($teacher)->get('/vice-principal/timetable')->assertForbidden();
        $this->actingAs($teacher)
            ->postJson('/vice-principal/timetable/absences', [
                'teacher_user_id' => $teacher->id,
                'absence_date' => self::SUNDAY,
                'type' => 'absence',
            ])
            ->assertForbidden();
    }

    public function test_vice_principal_can_log_and_remove_a_teacher_absence(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school);
        $teacher = $this->makeTeacher($school, 'أ. ناصر الشهري', 'العلوم');

        $this->actingAs($vicePrincipal)
            ->postJson('/vice-principal/timetable/absences', [
                'teacher_user_id' => $teacher->id,
                'absence_date' => self::SUNDAY,
                'type' => 'absence',
                'reason' => 'إجازة مرضية',
            ])
            ->assertCreated()
            ->assertJsonPath('message', 'تم تسجيل غياب المعلم بنجاح.')
            ->assertJsonPath('data.absences.0.teacher_name', 'أ. ناصر الشهري')
            ->assertJsonPath('data.absences.0.type', 'absence')
            ->assertJsonPath('data.absences.0.type_label', 'غياب');

        $this->assertDatabaseHas('teacher_absences', [
            'school_id' => $school->id,
            'teacher_user_id' => $teacher->id,
            'absence_date' => self::SUNDAY,
            'type' => 'absence',
            'day_of_week' => 0,
        ]);

        // Logging the same teacher and slot again refreshes the record instead of duplicating it.
        $this->actingAs($vicePrincipal)
            ->postJson('/vice-principal/timetable/absences', [
                'teacher_user_id' => $teacher->id,
                'absence_date' => self::SUNDAY,
                'type' => 'absence',
                'reason' => 'إجازة اضطرارية',
            ])
            ->assertCreated();

        $this->assertSame(1, TeacherAbsence::where('school_id', $school->id)->count());

        $absence = TeacherAbsence::where('school_id', $school->id)->firstOrFail();

        $this->actingAs($vicePrincipal)
            ->deleteJson("/vice-principal/timetable/absences/{$absence->id}")
            ->assertOk()
            ->assertJsonCount(0, 'data.absences');

        $this->assertDatabaseMissing('teacher_absences', ['id' => $absence->id]);
    }

    public function test_vice_principal_records_lateness_for_a_single_period(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school);
        $teacher = $this->makeTeacher($school, 'أ. ماجد العمري');

        $this->actingAs($vicePrincipal)
            ->postJson('/vice-principal/timetable/absences', [
                'teacher_user_id' => $teacher->id,
                'absence_date' => self::SUNDAY,
                'type' => 'lateness',
                'period_number' => 3,
            ])
            ->assertCreated()
            ->assertJsonPath('message', 'تم تسجيل تأخر المعلم بنجاح.')
            ->assertJsonPath('data.absences.0.type_label', 'تأخر')
            ->assertJsonPath('data.absences.0.period_number', 3);
    }

    public function test_suggestions_rank_free_teachers_fairly_and_assignment_blocks_busy_teachers(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school);

        $absentTeacher = $this->makeTeacher($school, 'أ. الغائب', 'العلوم');
        $busyTeacher = $this->makeTeacher($school, 'أ. المشغول', 'لغتي');
        $usedBefore = $this->makeTeacher($school, 'أ. منتظر سابقاً', 'إنجليزي');
        $leastUsed = $this->makeTeacher($school, 'أ. الأقل انتظاراً', 'حاسب');

        $classA = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);
        $classB = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / ب', 'periods_per_day' => 7]);

        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classA->id,
            'teacher_user_id' => $absentTeacher->id,
            'day_of_week' => 0,
            'period_number' => 2,
            'subject' => 'العلوم',
        ]);

        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classB->id,
            'teacher_user_id' => $busyTeacher->id,
            'day_of_week' => 0,
            'period_number' => 2,
            'subject' => 'لغتي',
        ]);

        WaitingAssignment::create([
            'school_id' => $school->id,
            'waiting_date' => '2026-12-01',
            'day_of_week' => 2,
            'period_number' => 1,
            'classroom_id' => $classA->id,
            'absent_teacher_id' => $absentTeacher->id,
            'substitute_teacher_id' => $usedBefore->id,
            'subject' => 'العلوم',
        ]);

        $response = $this->actingAs($vicePrincipal)
            ->getJson("/vice-principal/timetable/waiting/suggestions?absent_teacher_id={$absentTeacher->id}&waiting_date=".self::SUNDAY)
            ->assertOk()
            ->assertJsonPath('is_weekend', false)
            ->assertJsonCount(1, 'slots');

        $availableIds = collect($response->json('slots.0.available_teachers'))->pluck('id')->all();

        $this->assertNotContains($busyTeacher->id, $availableIds);
        $this->assertSame([$leastUsed->id, $usedBefore->id], $availableIds);

        // A teacher with a regular class at that slot cannot be assigned as a substitute.
        $this->actingAs($vicePrincipal)
            ->postJson('/vice-principal/timetable/waiting', [
                'waiting_date' => self::SUNDAY,
                'day_of_week' => 0,
                'period_number' => 2,
                'classroom_id' => $classA->id,
                'absent_teacher_id' => $absentTeacher->id,
                'substitute_teacher_id' => $busyTeacher->id,
                'subject' => 'العلوم',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'المعلم البديل لديه حصة أساسية في نفس الوقت ولا يمكن إسناد الانتظار له.');

        $this->actingAs($vicePrincipal)
            ->postJson('/vice-principal/timetable/waiting', [
                'waiting_date' => self::SUNDAY,
                'day_of_week' => 0,
                'period_number' => 2,
                'classroom_id' => $classA->id,
                'absent_teacher_id' => $absentTeacher->id,
                'substitute_teacher_id' => $leastUsed->id,
                'subject' => 'العلوم',
                'notes' => 'تم التنسيق',
            ])
            ->assertCreated()
            ->assertJsonPath('message', 'تم إسناد حصة الانتظار بنجاح.')
            ->assertJsonCount(1, 'data.waitings')
            ->assertJsonPath('data.waitings.0.substitute_teacher_name', 'أ. الأقل انتظاراً');

        $waiting = WaitingAssignment::whereDate('waiting_date', self::SUNDAY)->firstOrFail();

        $this->actingAs($vicePrincipal)
            ->deleteJson("/vice-principal/timetable/waiting/{$waiting->id}")
            ->assertOk()
            ->assertJsonPath('message', 'تم إلغاء حصة الانتظار.')
            ->assertJsonCount(0, 'data.waitings');
    }

    public function test_weekend_dates_return_no_suggestion_slots(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school);
        $teacher = $this->makeTeacher($school, 'أ. فيصل');

        // 2026-12-11 is a Friday.
        $this->actingAs($vicePrincipal)
            ->getJson("/vice-principal/timetable/waiting/suggestions?absent_teacher_id={$teacher->id}&waiting_date=2026-12-11")
            ->assertOk()
            ->assertJsonPath('is_weekend', true)
            ->assertJsonCount(0, 'slots');
    }

    public function test_school_isolation_blocks_cross_school_records(): void
    {
        $schoolA = $this->makeSchool('مدرسة أ');
        $schoolB = $this->makeSchool('مدرسة ب');
        $vicePrincipalB = $this->makeVicePrincipal($schoolB);

        $teacherA = $this->makeTeacher($schoolA, 'أ. تابع للمدرسة أ');
        $classA = SchoolClassroom::create(['school_id' => $schoolA->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);

        $absenceA = TeacherAbsence::create([
            'school_id' => $schoolA->id,
            'teacher_user_id' => $teacherA->id,
            'absence_date' => self::SUNDAY,
            'day_of_week' => 0,
            'type' => 'absence',
            'period_number' => 0,
        ]);

        $waitingA = WaitingAssignment::create([
            'school_id' => $schoolA->id,
            'waiting_date' => self::SUNDAY,
            'day_of_week' => 0,
            'period_number' => 1,
            'classroom_id' => $classA->id,
            'absent_teacher_id' => $teacherA->id,
            'substitute_teacher_id' => $teacherA->id,
            'subject' => 'العلوم',
        ]);

        $this->actingAs($vicePrincipalB)
            ->deleteJson("/vice-principal/timetable/absences/{$absenceA->id}")
            ->assertForbidden();

        $this->actingAs($vicePrincipalB)
            ->deleteJson("/vice-principal/timetable/waiting/{$waitingA->id}")
            ->assertForbidden();

        // A teacher of another school cannot be logged either.
        $this->actingAs($vicePrincipalB)
            ->postJson('/vice-principal/timetable/absences', [
                'teacher_user_id' => $teacherA->id,
                'absence_date' => self::SUNDAY,
                'type' => 'absence',
            ])
            ->assertStatus(422);
    }
}
