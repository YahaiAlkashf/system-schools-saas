<?php

namespace Tests\Feature\Counselor;

use App\Enums\UserRole;
use App\Models\Counselor;
use App\Models\School;
use App\Models\Student;
use App\Models\StudentIntakeForm;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentIntakeTest extends TestCase
{
    use RefreshDatabase;

    private function createCounselorWithStudent(string $schoolName = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $counselor = User::factory()->create([
            'role' => UserRole::COUNSELOR,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ]);

        Counselor::create([
            'school_id' => $school->id,
            'user_id' => $counselor->id,
            'specialty' => 'التوجيه الطلابي',
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'فهد عبدالله',
            'grade' => 'الثاني المتوسط',
            'classroom' => 'أ',
            'academic_year' => '1447-1448',
            'guardian_name' => 'عبدالله السهلي',
            'parent_phone' => '0500000001',
            'health_status' => 'سليم',
        ]);

        return [$school, $counselor, $student];
    }

    public function test_full_parent_intake_link_submission_and_counselor_approval_syncs_student_profile(): void
    {
        [, $counselor, $student] = $this->createCounselorWithStudent();

        // 1. Counselor views intake page and creates link
        $this->actingAs($counselor)
            ->get('/counselor/student-intake')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Counselor/StudentIntake'));

        $createRes = $this->actingAs($counselor)->postJson('/counselor/student-intake', [
            'student_id' => $student->id,
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('record.status', StudentIntakeForm::STATUS_PENDING_PARENT);

        $token = $createRes->json('record.token');
        $intakeId = $createRes->json('record.id');

        // 2. Unauthenticated parent opens public link
        $this->get("/intake/{$token}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/StudentIntakeForm')
                ->where('intake.student_name', 'فهد عبدالله')
            );

        // 3. Parent submits form with updated health/emergency/address + hand signature
        $parentSig = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        $this->postJson("/intake/{$token}", [
            'student_name' => 'فهد عبدالله',
            'grade' => 'الثاني المتوسط',
            'classroom' => 'أ',
            'guardian_name' => 'عبدالله محمد السهلي',
            'parent_phone' => '0551112223',
            'payload' => [
                'emergency_phone' => '0559998887',
                'health_status' => 'حساسية صدرية',
                'transport_type' => 'نقل مدرسي (حافلة)',
                'address' => 'حي النرجس - الرياض',
                'economic_status' => 'جيد ومستقر',
            ],
            'parent_signature' => $parentSig,
        ])->assertOk();

        // Student table must NOT be modified before counselor approval!
        $student->refresh();
        $this->assertSame('0500000001', $student->parent_phone);
        $this->assertSame('سليم', $student->health_status);

        // 4. Counselor approves with sync_to_student = true
        $this->actingAs($counselor)->putJson("/counselor/student-intake/{$intakeId}/review", [
            'action' => 'approve',
            'sync_to_student' => true,
            'counselor_notes' => [
                'risk_level' => 'medium',
                'assessment' => 'يحتاج متابعة صحية أثناء حصص البدنية',
                'intervention_plan' => 'إشعار معلم التربية البدنية بحالة الطالب',
            ],
        ])
            ->assertOk()
            ->assertJsonPath('record.status', StudentIntakeForm::STATUS_APPROVED)
            ->assertJsonPath('record.synced_to_student', true);

        // Now student table IS synced with the basic shared fields!
        $student->refresh();
        $this->assertSame('عبدالله محمد السهلي', $student->guardian_name);
        $this->assertSame('0551112223', $student->parent_phone);
        $this->assertSame('0559998887', $student->emergency_phone);
        $this->assertSame('حساسية صدرية', $student->health_status);
        $this->assertSame('نقل مدرسي (حافلة)', $student->transport_type);
        $this->assertSame('حي النرجس - الرياض', $student->address);

        // 5. Approved intake cannot be overwritten via public link
        $this->postJson("/intake/{$token}", [
            'student_name' => 'محاولة تعديل',
            'guardian_name' => 'ولي أمر',
            'parent_phone' => '0500000000',
            'payload' => [],
        ])->assertStatus(422);

        // 6. CSV export works
        $this->actingAs($counselor)
            ->get('/counselor/student-intake/export')
            ->assertOk();
    }

    public function test_counselor_cannot_access_other_school_intake_forms(): void
    {
        [, $counselorA] = $this->createCounselorWithStudent('مدرسة أ');
        [, $counselorB, $studentB] = $this->createCounselorWithStudent('مدرسة ب');

        $intakeB = $this->actingAs($counselorB)
            ->postJson('/counselor/student-intake', ['student_id' => $studentB->id])
            ->assertCreated()
            ->json('record.id');

        $this->actingAs($counselorA)
            ->getJson("/counselor/student-intake/{$intakeB}")
            ->assertForbidden();

        $this->actingAs($counselorA)
            ->deleteJson("/counselor/student-intake/{$intakeB}")
            ->assertForbidden();
    }
}
