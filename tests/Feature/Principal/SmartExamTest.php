<?php

namespace Tests\Feature\Principal;

use App\Enums\AiProviderType;
use App\Enums\BloomLevel;
use App\Enums\ExamStatus;
use App\Enums\QuestionDifficulty;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAiSetting;
use App\Models\SchoolQuestion;
use App\Models\SchoolSmartExam;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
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

    public function test_principal_can_grade_exam_sheet_from_uploaded_photo_using_ai_vision(): void
    {
        Http::fake([
            'api.openai.com/*' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => json_encode([
                                'student_name_detected' => 'سالم العتيبي',
                                'confidence_note' => 'الورقة واضحة تماماً.',
                                'answers' => [
                                    '1' => 'B',
                                    '2' => 'أ', // Arabic letter normalized to A (wrong vs C)
                                ],
                            ], JSON_UNESCAPED_UNICODE),
                        ],
                    ],
                ],
                'usage' => ['total_tokens' => 180],
            ], 200),
        ]);

        [$school, $principal] = $this->createPrincipalWithSchool('مدرسة التصحيح بالصور');
        $school->update(['ai_monthly_limit_override' => 0]);

        // Configure school OpenAI key and test fallback/vision routing
        config(['services.gemini.api_key' => '']);
        $school->update(['ai_monthly_limit_override' => 1]);
        SchoolAiSetting::create([
            'school_id' => $school->id,
            'provider' => AiProviderType::OPENAI,
            'api_key' => 'sk-vision-test-key',
            'model' => 'gpt-4o-mini',
            'is_enabled' => true,
            'use_when_quota_exceeded' => true,
        ]);

        // Force route to school key by setting platform key empty and quota exceeded
        \App\Models\SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $principal->id,
            'tool_type' => \App\Enums\AiToolType::OFFICIAL_REPORT,
            'title' => 'استهلاك سابق',
            'output_text' => 'نص',
            'tokens_used' => 10,
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => 'gemini',
            'key_source' => 'platform',
        ]);

        $q1 = SchoolQuestion::create([
            'school_id' => $school->id,
            'subject_name' => 'رياضيات',
            'grade_name' => 'أول ثانوي',
            'bloom_level' => BloomLevel::APPLYING,
            'difficulty' => QuestionDifficulty::EASY,
            'question_text' => '2 + 3 = ?',
            'options' => ['A' => '4', 'B' => '5', 'C' => '6', 'D' => '7'],
            'correct_option' => 'B',
            'points' => 2,
        ]);

        $q2 = SchoolQuestion::create([
            'school_id' => $school->id,
            'subject_name' => 'رياضيات',
            'grade_name' => 'أول ثانوي',
            'bloom_level' => BloomLevel::APPLYING,
            'difficulty' => QuestionDifficulty::MEDIUM,
            'question_text' => '3 * 3 = ?',
            'options' => ['A' => '6', 'B' => '8', 'C' => '9', 'D' => '12'],
            'correct_option' => 'C',
            'points' => 2,
        ]);

        $exam = SchoolSmartExam::create([
            'school_id' => $school->id,
            'exam_code' => "EXM-{$school->id}-2026-0099",
            'title' => 'اختبار التصحيح بالصور',
            'subject_name' => 'رياضيات',
            'grade_name' => 'أول ثانوي',
            'status' => ExamStatus::PUBLISHED,
            'question_ids' => [$q1->id, $q2->id],
            'total_points' => 4,
        ]);

        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $photo = UploadedFile::fake()->createWithContent('sheet.png', $pngBytes);

        $res = $this->actingAs($principal)->post("/principal/smart-exams/exams/{$exam->id}/grade-image", [
            'image' => $photo,
            'auto_save' => true,
        ], ['Accept' => 'application/json'])->assertCreated();

        $res->assertJsonPath('result.student_name_detected', 'سالم العتيبي')
            ->assertJsonPath('result.percentage', 50)
            ->assertJsonPath('result.passed', true)
            ->assertJsonPath('result.key_source', 'school')
            ->assertJsonPath('submission.student_name', 'سالم العتيبي');
    }
}
