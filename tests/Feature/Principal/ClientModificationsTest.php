<?php

namespace Tests\Feature\Principal;

use App\Enums\ClassroomVisitObserverRole;
use App\Enums\SchoolThemePreset;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientModificationsTest extends TestCase
{
    use RefreshDatabase;

    private function seedSchoolAndPrincipal(): array
    {
        $school = School::create([
            'name' => 'المدرسة الأصلية الرسمية',
            'ministry_code' => '441200',
            'city' => 'الرياض',
            'is_active' => true,
            'brand_color' => SchoolThemePreset::BOYS->value,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'أ. مدير المدرسة',
        ]);

        return [$school, $principal];
    }

    public function test_principal_cannot_modify_core_school_data_but_can_save_lavender_theme(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $this->actingAs($principal)
            ->putJson('/principal/settings/identity', [
                'name' => 'اسم مخترق',
                'ministry_code' => '999999',
                'brand_color' => SchoolThemePreset::LAVENDER->value,
            ])
            ->assertOk()
            ->assertJsonPath('school.brand_color', SchoolThemePreset::LAVENDER->value)
            ->assertJsonPath('school.name', 'المدرسة الأصلية الرسمية')
            ->assertJsonPath('school.ministry_code', '441200');

        $school->refresh();
        $this->assertEquals('المدرسة الأصلية الرسمية', $school->name);
        $this->assertEquals('441200', $school->ministry_code);
        $this->assertEquals(SchoolThemePreset::LAVENDER->value, $school->brand_color);
    }

    public function test_principal_can_export_full_school_data_zip(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $res = $this->actingAs($principal)
            ->get('/principal/settings/export-data')
            ->assertOk();

        $this->assertStringContainsString('application/zip', (string) $res->headers->get('Content-Type'));
    }

    public function test_whatsapp_period_alerts_free_minutes_and_classroom_visits_for_principal_and_vp(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();
        $vp = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::VICE_PRINCIPAL, 'name' => 'أ. وكيل المدرسة']);
        $teacher = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER, 'name' => 'أ. معلم العلوم']);
        $classroom = SchoolClassroom::create(['school_id' => $school->id, 'name' => '2/أ', 'grade' => 'الثاني']);

        // Free numeric minutes (e.g., 3 minutes before period)
        $this->actingAs($principal)
            ->postJson('/principal/timetable/period-alerts', [
                'whatsapp_period_alerts_enabled' => true,
                'whatsapp_alert_minutes_before' => 3,
            ])
            ->assertOk()
            ->assertJsonPath('bell_schedule.whatsapp_period_alerts_enabled', true)
            ->assertJsonPath('bell_schedule.whatsapp_alert_minutes_before', 3);

        // Classroom visits for Principal & VP
        $this->actingAs($principal)
            ->postJson('/principal/timetable/classroom-visits', [
                'observer_role' => ClassroomVisitObserverRole::VICE_PRINCIPAL->value,
                'observer_user_id' => $vp->id,
                'teacher_user_id' => $teacher->id,
                'classroom_id' => $classroom->id,
                'visit_date' => now()->toDateString(),
                'period_number' => 2,
                'subject' => 'العلوم',
            ])
            ->assertCreated();

        $this->actingAs($principal)
            ->getJson('/principal/timetable/classroom-visits')
            ->assertOk()
            ->assertJsonCount(1, 'visits');
    }

    public function test_available_teachers_generator_and_one_click_substitute_marks_original_absent(): void
    {
        [$school, $principal] = $this->seedSchoolAndPrincipal();

        $absentTeacher = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER, 'name' => 'أ. المعلم الغائب']);
        $freeTeacher = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER, 'name' => 'أ. المعلم البديل']);
        $classroom = SchoolClassroom::create(['school_id' => $school->id, 'name' => '3/ب', 'grade' => 'الثالث']);

        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classroom->id,
            'teacher_user_id' => $absentTeacher->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'الرياضيات',
        ]);

        $avail = $this->actingAs($principal)
            ->getJson("/principal/timetable/available-teachers?day_of_week=0&period_number=1&exclude_teacher_id={$absentTeacher->id}")
            ->assertOk();

        $this->assertEquals($freeTeacher->id, $avail->json('available_teachers.0.id'));
        $this->assertTrue($avail->json('available_teachers.0.is_best_recommended'));

        $this->actingAs($principal)
            ->postJson('/principal/timetable/assign-substitute', [
                'waiting_date' => now()->toDateString(),
                'day_of_week' => 0,
                'period_number' => 1,
                'classroom_id' => $classroom->id,
                'absent_teacher_id' => $absentTeacher->id,
                'substitute_teacher_id' => $freeTeacher->id,
                'subject' => 'الرياضيات',
                'mark_absent' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('absence_marked', true);

        $this->assertDatabaseHas('waiting_assignments', [
            'school_id' => $school->id,
            'absent_teacher_id' => $absentTeacher->id,
            'substitute_teacher_id' => $freeTeacher->id,
            'period_number' => 1,
        ]);

        $this->assertDatabaseHas('teacher_absence_inquiries', [
            'school_id' => $school->id,
            'teacher_id' => $absentTeacher->id,
            'period_number' => 1,
        ]);
    }
}
