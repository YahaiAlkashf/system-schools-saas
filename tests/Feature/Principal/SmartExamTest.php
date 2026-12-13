<?php

namespace Tests\Feature\Principal;

use App\Enums\BloomLevel;
use App\Enums\ExamStatus;
use App\Enums\QuestionDifficulty;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolQuestion;
use App\Models\SchoolSmartExam;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SmartExamTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الاختبارات'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_seed_questions_create_exam_auto_grade_and_analyze_learning_loss(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/smart-exams')->assertOk();

        // 1. Seed 12 questions
        $this->actingAs($principal)
            ->postJson('/principal/smart-exams/seed-questions')
            ->assertOk()
            ->assertJsonPath('created', 12);

        // 2. Store custom question (2 pts, correct = B) & another (2 pts, correct = C)
        $q1 = $this->actingAs($principal)
            ->postJson('/principal/smart-exams/questions', [
                'subject_name' => 'الرياضيات',
                'grade_name' => 'أول ثانوي',
                'unit_name' => 'المعادلات الخطية',
                'bloom_level' => BloomLevel::APPLYING->value,
                'difficulty' => QuestionDifficulty::MEDIUM->value,
                'question_text' => 'حل المعادلة 2x = 10 هو:',
                'options' => ['A' => '2', 'B' => '5', 'C' => '8', 'D' => '20'],
                'correct_option' => 'B',
                'points' => 2,
            ])
            ->assertCreated()
            ->json('question.id');

        $q2 = $this->actingAs($principal)
            ->postJson('/principal/smart-exams/questions', [
                'subject_name' => 'الرياضيات',
                'grade_name' => 'أول ثانوي',
                'unit_name' => 'الهندسة الفراغية',
                'bloom_level' => BloomLevel::ANALYZING->value,
                'difficulty' => QuestionDifficulty::HARD->value,
                'question_text' => 'عدد أوجه المكعب يساوي:',
                'options' => ['A' => '4', 'B' => '5', 'C' => '6', 'D' => '8'],
                'correct_option' => 'C',
                'points' => 2,
            ])
            ->assertCreated()
            ->json('question.id');

        // 3. Create Exam with q1 & q2 (total 4 pts)
        $examRes = $this->actingAs($principal)
            ->postJson('/principal/smart-exams/exams', [
                'title' => 'اختبار الرياضيات التشخيصي',
                'subject_name' => 'الرياضيات',
                'grade_name' => 'أول ثانوي',
                'question_ids' => [$q1, $q2],
            ])
            ->assertCreated();

        $examId = $examRes->json('exam.id');
        $this->assertStringStartsWith("EXM-{$school->id}-", $examRes->json('exam.exam_code'));

        // 4. Auto-grade student: gets q1 right (B), q2 wrong (A) => 2/4 = 50%, passed = true
        $subRes = $this->actingAs($principal)
            ->postJson("/principal/smart-exams/exams/{$examId}/submissions", [
                'student_name' => 'أحمد القحطاني',
                'classroom_name' => 'أول ثانوي - أ',
                'answers' => [(string) $q1 => 'B', (string) $q2 => 'A'],
            ])
            ->assertCreated();

        $this->assertEquals(2.0, (float) $subRes->json('submission.score'));
        $this->assertEquals(4.0, (float) $subRes->json('submission.max_score'));
        $this->assertEquals(50, $subRes->json('submission.percentage'));
        $this->assertTrue($subRes->json('submission.passed'));

        // 5. Analytics must flag q2 (0% accuracy < 60%) as Learning Loss!
        $analyticsRes = $this->actingAs($principal)
            ->getJson("/principal/smart-exams/exams/{$examId}/analytics")
            ->assertOk();

        $this->assertEquals(1, $analyticsRes->json('stats.learning_loss_count'));
        $this->assertEquals('الهندسة الفراغية', $analyticsRes->json('learning_loss_skills.0.unit_name'));

        // 6. Export CSV & cleanup
        $this->actingAs($principal)->get("/principal/smart-exams/exams/{$examId}/export")->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/smart-exams/exams/{$examId}")->assertOk();
    }

    public function test_principal_cannot_access_other_school_exam(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $q = SchoolQuestion::create([
            'school_id' => $schoolA->id,
            'subject_name' => 'علوم',
            'grade_name' => 'أول',
            'bloom_level' => BloomLevel::REMEMBERING,
            'difficulty' => QuestionDifficulty::EASY,
            'question_text' => 'سؤال',
            'options' => ['A' => '1', 'B' => '2', 'C' => '3', 'D' => '4'],
            'correct_option' => 'A',
            'points' => 1,
        ]);

        $exam = SchoolSmartExam::create([
            'school_id' => $schoolA->id,
            'exam_code' => "EXM-{$schoolA->id}-2026-0001",
            'title' => 'اختبار أ',
            'subject_name' => 'علوم',
            'grade_name' => 'أول',
            'status' => ExamStatus::PUBLISHED,
            'question_ids' => [$q->id],
            'total_points' => 1,
        ]);

        $this->actingAs($principalB)->getJson("/principal/smart-exams/exams/{$exam->id}/analytics")->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/smart-exams/exams/{$exam->id}")->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/smart-exams/questions/{$q->id}")->assertForbidden();
    }
}
