<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\UserRole;
use App\Models\AcademicCalendarEvent;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\VicePrincipal;
use App\Models\WaitingAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VicePrincipalInteractivePagesTest extends TestCase
{
    use RefreshDatabase;

    private function createVp(School $school): User
    {
        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL->value,
        ]);
        VicePrincipal::create([
            'user_id' => $vp->id,
            'school_id' => $school->id,
            'vp_track' => 'الشؤون التعليمية',
        ]);

        return $vp;
    }

    public function test_vp_can_manage_personal_signature(): void
    {
        $school = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $vp = $this->createVp($school);

        $this->actingAs($vp)
            ->get('/vice-principal/settings')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p->component('VicePrincipal/Settings'));

        $sig = 'data:image/png;base64,'.base64_encode('fake-png');
        $this->actingAs($vp)
            ->postJson('/vice-principal/settings/signature', ['signature_data' => $sig])
            ->assertOk();

        $this->assertSame($sig, $vp->fresh()->signature_data);

        $this->actingAs($vp)
            ->deleteJson('/vice-principal/settings/signature')
            ->assertOk();

        $this->assertNull($vp->fresh()->signature_data);
    }

    public function test_vp_can_view_calendar_and_manage_school_events_only(): void
    {
        $schoolA = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة ب', 'is_active' => true]);
        $vpA = $this->createVp($schoolA);

        $this->actingAs($vpA)
            ->get('/vice-principal/calendar')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p->component('VicePrincipal/Calendar'));

        $resp = $this->actingAs($vpA)
            ->postJson('/vice-principal/calendar/events', [
                'title' => 'فعالية اليوم المفتوح',
                'start_date' => '2026-12-20',
            ])
            ->assertCreated();

        $eventId = $resp->json('event.id');
        $this->actingAs($vpA)
            ->deleteJson("/vice-principal/calendar/events/{$eventId}")
            ->assertOk();

        // Cross-school event cannot be deleted
        $otherEvent = AcademicCalendarEvent::create([
            'school_id' => $schoolB->id,
            'region' => 'rest',
            'type' => 'school_event',
            'title' => 'فعالية مدرسة أخرى',
            'start_date' => '2026-12-21',
        ]);

        $this->actingAs($vpA)
            ->deleteJson("/vice-principal/calendar/events/{$otherEvent->id}")
            ->assertForbidden();
    }

    public function test_vp_can_browse_isolated_teachers_and_students_directories(): void
    {
        $schoolA = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة ب', 'is_active' => true]);
        $vpA = $this->createVp($schoolA);

        $tA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::TEACHER->value]);
        Teacher::create(['user_id' => $tA->id, 'school_id' => $schoolA->id, 'subject' => 'الرياضيات']);
        User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::TEACHER->value]);

        Student::create([
            'school_id' => $schoolA->id,
            'name' => 'طالب أ',
            'grade' => 'أول',
            'classroom' => 'أول / أ',
            'parent_phone' => '0501111111',
            'academic_year' => '1448هـ',
        ]);
        Student::create([
            'school_id' => $schoolB->id,
            'name' => 'طالب ب',
            'grade' => 'أول',
            'classroom' => 'أول / أ',
            'parent_phone' => '0502222222',
            'academic_year' => '1448هـ',
        ]);

        $this->actingAs($vpA)
            ->get('/vice-principal/staff/teachers')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('VicePrincipal/Teachers')
                ->has('teachers', 1)
            );

        $this->actingAs($vpA)
            ->get('/vice-principal/staff/students')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('VicePrincipal/Students')
                ->has('students', 1)
            );
    }

    public function test_vp_can_view_timetable_and_assign_smart_waiting(): void
    {
        $school = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $vp = $this->createVp($school);

        $absent = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER->value]);
        $sub = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER->value]);
        $classroom = SchoolClassroom::create(['school_id' => $school->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);

        // 2026-12-06 is Sunday (day_of_week = 0)
        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classroom->id,
            'teacher_user_id' => $absent->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'العلوم',
        ]);

        $this->actingAs($vp)
            ->get('/vice-principal/timetable')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p->component('VicePrincipal/Timetable'));

        $this->actingAs($vp)
            ->getJson("/vice-principal/timetable/waiting/suggestions?absent_teacher_id={$absent->id}&waiting_date=2026-12-06")
            ->assertOk()
            ->assertJsonCount(1, 'slots');

        $this->actingAs($vp)
            ->postJson('/vice-principal/timetable/waiting', [
                'waiting_date' => '2026-12-06',
                'day_of_week' => 0,
                'period_number' => 1,
                'classroom_id' => $classroom->id,
                'absent_teacher_id' => $absent->id,
                'substitute_teacher_id' => $sub->id,
                'subject' => 'العلوم',
            ])
            ->assertCreated();

        $waiting = WaitingAssignment::where('school_id', $school->id)->firstOrFail();

        $this->actingAs($vp)
            ->deleteJson("/vice-principal/timetable/waiting/{$waiting->id}")
            ->assertOk();
    }
}
