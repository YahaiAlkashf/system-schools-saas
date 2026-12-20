<?php

namespace Tests\Feature\Principal;

use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TeacherAbsenceInquiry;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class MemberFilesTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_search_filter_and_view_teacher_attendance_and_other_member_dossiers(): void
    {
        $school = School::create([
            'name' => 'مدرسة التميز للملفات',
            'email' => 'files-'.uniqid().'@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
            'name' => 'الوكيل خالد',
        ]);

        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أ. عبدالله السبيعي',
            'national_id' => '1099887766',
        ]);
        Teacher::create([
            'user_id' => $teacher->id,
            'school_id' => $school->id,
            'subject' => 'الفيزياء',
            'weekly_quota' => 20,
        ]);

        $subTeacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أ. فهد المطيري',
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'الطالب سلمان',
            'national_id' => '1122334455',
            'academic_year' => '1447-1448',
            'grade' => 'الأول الثانوي',
            'classroom' => 'أ',
            'parent_phone' => '0550001122',
        ]);

        $classroom = SchoolClassroom::create([
            'school_id' => $school->id,
            'name' => 'أول ثانوي - أ',
            'grade' => 'الأول الثانوي',
        ]);

        TimetableEntry::create([
            'school_id' => $school->id,
            'classroom_id' => $classroom->id,
            'teacher_user_id' => $teacher->id,
            'day_of_week' => 1,
            'period_number' => 1,
            'subject' => 'الفيزياء',
        ]);

        WaitingAssignment::create([
            'school_id' => $school->id,
            'waiting_date' => '2026-12-19',
            'day_of_week' => 1,
            'period_number' => 1,
            'classroom_id' => $classroom->id,
            'absent_teacher_id' => $teacher->id,
            'substitute_teacher_id' => $subTeacher->id,
            'subject' => 'الفيزياء',
            'created_by' => $vp->id,
        ]);

        TeacherAbsenceInquiry::create([
            'school_id' => $school->id,
            'teacher_id' => $teacher->id,
            'created_by' => $vp->id,
            'inquiry_number' => 'INQ-20261219-TEST',
            'token' => Str::random(40),
            'inquiry_type' => TeacherInquiryType::CLASS_LATENESS,
            'incident_date' => '2026-12-19',
            'period_number' => 1,
            'status' => TeacherInquiryStatus::SUBMITTED_BY_TEACHER,
            'teacher_excuse' => 'ظرف مروري طارئ.',
        ]);

        // Non-principal is blocked
        $this->actingAs($vp)->get('/principal/member-files')->assertForbidden();

        // Principal opens page
        $this->actingAs($principal)->get('/principal/member-files')->assertOk();

        // List all members & counts
        $this->actingAs($principal)
            ->getJson('/principal/member-files/list')
            ->assertOk()
            ->assertJsonPath('counts.teacher', 2)
            ->assertJsonPath('counts.vice_principal', 1)
            ->assertJsonPath('counts.student', 1);

        // Search by national_id
        $this->actingAs($principal)
            ->getJson('/principal/member-files/list?category=teacher&search=1099887766')
            ->assertOk()
            ->assertJsonCount(1, 'members')
            ->assertJsonPath('members.0.name', 'أ. عبدالله السبيعي');

        // Teacher dossier shows attendance/missed/inquiry records
        $this->actingAs($principal)
            ->getJson("/principal/member-files/teacher/{$teacher->id}")
            ->assertOk()
            ->assertJsonPath('profile.summary.weekly_periods_count', 1)
            ->assertJsonPath('profile.summary.missed_periods_count', 1)
            ->assertJsonPath('profile.summary.inquiries_total', 1)
            ->assertJsonPath('profile.absence_inquiries.0.teacher_excuse', 'ظرف مروري طارئ.');

        // Student & VP dossiers
        $this->actingAs($principal)
            ->getJson("/principal/member-files/student/{$student->id}")
            ->assertOk()
            ->assertJsonPath('profile.basic.name', 'الطالب سلمان');

        $this->actingAs($principal)
            ->getJson("/principal/member-files/vice_principal/{$vp->id}")
            ->assertOk()
            ->assertJsonPath('profile.summary.issued_inquiries_count', 1);

        // Cross-school isolation
        $otherSchool = School::create([
            'name' => 'مدرسة أخرى',
            'email' => 'other-'.uniqid().'@example.test',
            'is_active' => true,
        ]);
        $otherPrincipal = User::factory()->create([
            'school_id' => $otherSchool->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($otherPrincipal)
            ->getJson("/principal/member-files/teacher/{$teacher->id}")
            ->assertNotFound();
    }
}
