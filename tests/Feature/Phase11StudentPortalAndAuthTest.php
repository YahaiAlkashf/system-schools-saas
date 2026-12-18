<?php

namespace Tests\Feature;

use App\Enums\QuduratDifficulty;
use App\Enums\QuduratTrack;
use App\Enums\UserRole;
use App\Models\QuduratQuestion;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class Phase11StudentPortalAndAuthTest extends TestCase
{
    use RefreshDatabase;

    private function makeSchool(string $name = 'ثانوية مِدراك'): School
    {
        return School::create([
            'name' => $name,
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);
    }

    public function test_users_can_login_with_national_id_including_arabic_digits(): void
    {
        $school = $this->makeSchool();

        // Teacher with national_id
        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'national_id' => '1098765432',
            'role' => UserRole::TEACHER,
            'password' => Hash::make('secret123'),
        ]);

        // Login with ASCII national_id
        $this->post('/login', [
            'email' => '1098765432',
            'password' => 'secret123',
        ])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($teacher);
        $this->post('/logout');

        // Counselor login with Arabic-Indic digits
        $counselor = User::factory()->create([
            'school_id' => $school->id,
            'national_id' => '1011223344',
            'role' => UserRole::COUNSELOR,
            'password' => Hash::make('secret123'),
        ]);

        $this->post('/login', [
            'email' => '١٠١١٢٢٣٣٤٤',
            'password' => 'secret123',
        ])->assertRedirect('/counselor/dashboard');
        $this->assertAuthenticatedAs($counselor);
    }

    public function test_school_cannot_have_more_than_one_principal(): void
    {
        $schoolA = $this->makeSchool('مدرسة أ');
        $schoolB = $this->makeSchool('مدرسة ب');

        $superAdmin = User::factory()->create([
            'school_id' => null,
            'role' => UserRole::SUPER_ADMIN,
        ]);

        $principalA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::PRINCIPAL,
            'national_id' => '1000000001',
        ]);

        // 1. Model-level guard prevents creating a 2nd principal for schoolA
        $threw = false;
        try {
            User::factory()->create([
                'school_id' => $schoolA->id,
                'role' => UserRole::PRINCIPAL,
                'national_id' => '1000000002',
            ]);
        } catch (ValidationException $e) {
            $threw = true;
            $this->assertArrayHasKey('role', $e->errors());
        }
        $this->assertTrue($threw, 'Expected ValidationException when creating a second principal for the same school.');

        // 2. Updating the SAME principal still succeeds
        $principalA->update(['name' => 'المدير المحدث']);
        $this->assertSame('المدير المحدث', $principalA->fresh()->name);

        // 3. SuperAdmin endpoint rejects creating a 2nd principal for schoolA
        $this->actingAs($superAdmin)
            ->postJson("/super-admin/schools/{$schoolA->id}/users", [
                'school_id' => $schoolA->id,
                'name' => 'مدير ثانٍ',
                'email' => 'second.principal@example.test',
                'national_id' => '1000000003',
                'password' => '12345678',
                'role' => UserRole::PRINCIPAL->value,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);

        // 4. Promoting an existing teacher to principal in schoolA is also rejected
        $teacherA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::TEACHER,
        ]);
        $this->actingAs($superAdmin)
            ->putJson("/super-admin/users/{$teacherA->id}", [
                'name' => $teacherA->name,
                'email' => $teacherA->email,
                'role' => UserRole::PRINCIPAL->value,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['role']);

        // 5. Creating a principal for a DIFFERENT school succeeds
        $principalB = User::factory()->create([
            'school_id' => $schoolB->id,
            'role' => UserRole::PRINCIPAL,
            'national_id' => '1000000004',
        ]);
        $this->assertSame($schoolB->id, $principalB->school_id);
    }

    public function test_student_account_provisioning_portal_and_qudurat_academy_flow(): void
    {
        $schoolA = $this->makeSchool('ثانوية النخبة');
        $schoolB = $this->makeSchool('ثانوية أخرى');

        $principalA = User::factory()->create([
            'school_id' => $schoolA->id,
            'role' => UserRole::PRINCIPAL,
        ]);
        $principalB = User::factory()->create([
            'school_id' => $schoolB->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // 1. Principal creates student and provisions login account via national_id
        $student = Student::create([
            'school_id' => $schoolA->id,
            'name' => 'سالم بن محمد الدوسري',
            'national_id' => '1122334455',
            'grade' => 'ثالث ثانوي',
            'classroom' => '3/أ',
            'academic_year' => '1446',
            'parent_phone' => '0551112233',
        ]);

        $this->actingAs($principalA)
            ->postJson("/principal/staff/students/{$student->id}/provision-account", [
                'password' => 'student123',
            ])
            ->assertCreated()
            ->assertJsonPath('credentials.national_id', '1122334455');

        $student->refresh();
        $this->assertNotNull($student->user_id);

        // 2. Principal manages Qudurat Academy & seeds starter questions
        $this->actingAs($principalA)
            ->get('/principal/qudurat-academy')
            ->assertOk();

        $this->actingAs($principalA)
            ->postJson('/principal/qudurat-academy/seed-defaults')
            ->assertOk()
            ->assertJsonPath('created', 10);

        $customRes = $this->actingAs($principalA)
            ->postJson('/principal/qudurat-academy/questions', [
                'track' => QuduratTrack::QUANTITATIVE->value,
                'difficulty' => QuduratDifficulty::EASY->value,
                'question_text' => 'ما ناتج 12 × 5؟',
                'options' => ['50', '55', '60', '65'],
                'correct_index' => 2,
                'explanation' => '12 × 5 = 60.',
            ])
            ->assertCreated();

        $customQId = $customRes->json('question.id');

        // Cross-school isolation on question deletion
        $this->actingAs($principalB)
            ->deleteJson("/principal/qudurat-academy/questions/{$customQId}")
            ->assertForbidden();

        // Non-student cannot open /student/dashboard
        $this->actingAs($principalA)
            ->get('/student/dashboard')
            ->assertForbidden();

        // 3. Student logs in via National ID and accesses portal + Qudurat Academy
        $this->post('/logout');

        $this->post('/login', [
            'email' => '1122334455',
            'password' => 'student123',
        ])->assertRedirect('/student/dashboard');

        $this->get('/student/dashboard')->assertOk();
        $this->get('/student/qudurat')->assertOk();

        $qRes = $this->getJson('/student/qudurat/questions?track=quantitative')
            ->assertOk();
        $this->assertNotEmpty($qRes->json('questions'));

        $targetQuestion = QuduratQuestion::findOrFail($customQId);

        $this->postJson('/student/qudurat/submit', [
            'track' => QuduratTrack::QUANTITATIVE->value,
            'duration_seconds' => 42,
            'answers' => [
                [
                    'question_id' => $targetQuestion->id,
                    'selected_index' => $targetQuestion->correct_index,
                ],
            ],
        ])
            ->assertCreated()
            ->assertJsonPath('attempt.score_percentage', 100)
            ->assertJsonPath('attempt.correct_answers', 1);

        // 4. Principal sees the student on Qudurat leaderboard & can delete custom question
        $this->actingAs($principalA)
            ->getJson('/principal/qudurat-academy/data')
            ->assertOk()
            ->assertJsonPath('stats.total_attempts', 1)
            ->assertJsonPath('stats.avg_readiness', 100)
            ->assertJsonPath('leaderboard.0.student_name', 'سالم بن محمد الدوسري');

        $this->actingAs($principalA)
            ->deleteJson("/principal/qudurat-academy/questions/{$customQId}")
            ->assertOk();
    }
}
