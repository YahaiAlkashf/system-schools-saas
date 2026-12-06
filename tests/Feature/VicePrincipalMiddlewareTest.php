<?php

namespace Tests\Feature;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VicePrincipalMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    private function makeSchool(array $attributes = []): School
    {
        return School::create(array_merge([
            'name' => 'مدرسة الاختبار',
            'stage' => 'الثانوية',
            'city' => 'جازان',
            'is_active' => true,
        ], $attributes));
    }

    private function makeVicePrincipal(School $school, VpTrack $track = VpTrack::GENERAL): User
    {
        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
        ]);

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => $track,
            'job_number' => 'VP-TEST-1',
        ]);

        return $user;
    }

    public function test_guest_is_redirected_to_login_when_accessing_vice_principal_dashboard(): void
    {
        $this->get(route('vice-principal.dashboard'))->assertRedirect(route('login'));
    }

    public function test_users_of_other_roles_get_403_forbidden(): void
    {
        $school = $this->makeSchool();

        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);
        $teacher = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::TEACHER]);
        $superAdmin = User::factory()->superAdmin()->create();

        $this->actingAs($principal)->get(route('vice-principal.dashboard'))->assertForbidden();
        $this->actingAs($teacher)->get(route('vice-principal.dashboard'))->assertForbidden();
        $this->actingAs($superAdmin)->get(route('vice-principal.dashboard'))->assertForbidden();
    }

    public function test_vice_principal_can_open_every_menu_page(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school, VpTrack::EDUCATIONAL);

        $routes = [
            'vice-principal.dashboard',
            'vice-principal.timetable',
            'vice-principal.calendar',
            'vice-principal.approvals',
            'vice-principal.staff',
            'vice-principal.settings',
            'vice-principal.educational.classroom-follow-up',
            'vice-principal.educational.exams-control',
            'vice-principal.school-affairs.attendance-discipline',
            'vice-principal.school-affairs.custody-facilities',
            'vice-principal.student-affairs.behavior-attendance',
            'vice-principal.student-affairs.excellence-clubs',
            'vice-principal.plans.school-improvement',
            'vice-principal.plans.circulars-programs',
        ];

        foreach ($routes as $name) {
            $this->actingAs($vicePrincipal)->get(route($name))->assertOk();
        }

        $this->actingAs($vicePrincipal)
            ->get(route('vice-principal.forms.show', ['formKey' => SchoolFormKey::FORM_02_CLASSROOM_VISIT->value]))
            ->assertOk();
    }

    public function test_dashboard_statistics_come_from_the_database(): void
    {
        $school = $this->makeSchool();
        $vicePrincipal = $this->makeVicePrincipal($school, VpTrack::EDUCATIONAL);

        Student::create([
            'school_id' => $school->id,
            'name' => 'طالب أول',
            'academic_year' => '1448هـ',
            'classroom' => 'أول ثانوي أ',
            'parent_phone' => '0500000000',
        ]);
        Student::create([
            'school_id' => $school->id,
            'name' => 'طالب ثانٍ',
            'academic_year' => '1448هـ',
            'classroom' => 'أول ثانوي ب',
            'parent_phone' => '0500000001',
        ]);

        SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vicePrincipal->id,
            'department' => SchoolFormDepartment::TEACHING_LEARNING,
            'section' => 'timetable-waiting',
            'form_key' => SchoolFormKey::FORM_25_TIMETABLE_QUOTAS,
            'form_code' => '25',
            'title' => 'نصاب الجدول المدرسي',
            'status' => SchoolFormStatus::PENDING_APPROVAL,
        ]);

        SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vicePrincipal->id,
            'department' => SchoolFormDepartment::TEACHING_LEARNING,
            'section' => 'timetable-waiting',
            'form_key' => SchoolFormKey::FORM_38_WEEKLY_WAITING_SCHEDULE,
            'form_code' => '38',
            'title' => 'سجل الانتظار الأسبوعي',
            'status' => SchoolFormStatus::DRAFT,
        ]);

        $this->actingAs($vicePrincipal)
            ->get(route('vice-principal.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Dashboard')
                ->where('track.key', VpTrack::EDUCATIONAL->value)
                ->where('stats.students_count', 2)
                ->where('stats.in_progress_count', 1)
                ->where('stats.pending_approval_count', 1)
                ->where('stats.returned_count', 0)
                ->where('stats.my_records_count', 2)
                ->has('shortcuts', 4)
            );
    }

    public function test_expired_school_locks_the_vice_principal_out_and_is_deactivated(): void
    {
        $school = $this->makeSchool(['subscription_ends_at' => now()->subDay()->toDateString()]);
        $vicePrincipal = $this->makeVicePrincipal($school);

        $this->actingAs($vicePrincipal)
            ->get(route('vice-principal.dashboard'))
            ->assertRedirect(route('login'));

        $this->assertGuest();
        $this->assertFalse($school->fresh()->is_active);
    }

    public function test_active_school_keeps_access_open(): void
    {
        $school = $this->makeSchool(['subscription_ends_at' => now()->addMonth()->toDateString()]);
        $vicePrincipal = $this->makeVicePrincipal($school);

        $this->actingAs($vicePrincipal)->get(route('vice-principal.dashboard'))->assertOk();
        $this->assertTrue($school->fresh()->is_active);
    }
}
