<?php

namespace Tests\Feature\Principal;

use App\Enums\ExamStatus;
use App\Enums\LibraryResourceType;
use App\Enums\MediaPostStatus;
use App\Enums\UserRole;
use App\Enums\WarningAlertStatus;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use App\Models\School;
use App\Models\SchoolDigitalResource;
use App\Models\SchoolExamSubmission;
use App\Models\SchoolSmartExam;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase10ModulesTest extends TestCase
{
    use RefreshDatabase;

    private function makePrincipal(): array
    {
        $school = School::create([
            'name' => 'ثانوية مدراك النموذجية',
            'email' => 'school-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $user = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $user];
    }

    public function test_early_warning_crud_auto_scan_notify_and_cross_school_isolation(): void
    {
        config(['services.gowa.url' => '']);

        [$schoolA, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/early-warning')
            ->assertOk();

        // Manual store
        $createRes = $this->actingAs($principalA)
            ->postJson('/principal/early-warning', [
                'student_name' => 'خالد بن سعد العتيبي',
                'classroom_name' => 'أول ثانوي / أ',
                'parent_phone' => '0551234567',
                'category' => WarningCategory::ABSENCE_LATE->value,
                'risk_level' => WarningRiskLevel::HIGH->value,
                'indicator_details' => 'تجاوز الطالب 4 أيام غياب بدون عذر خلال أسبوعين.',
                'intervention_plan' => 'جلسة إرشادية والتواصل مع ولي الأمر.',
            ])
            ->assertCreated();

        $warningId = $createRes->json('warning.id');
        $this->assertNotNull($warningId);

        // Seed failed exam submission for auto-scan
        $student = Student::create([
            'school_id' => $schoolA->id,
            'name' => 'فيصل القحطاني',
            'grade' => 'ثاني ثانوي',
            'classroom' => '2/أ',
            'academic_year' => '1446',
            'parent_phone' => '0509876543',
        ]);

        $exam = SchoolSmartExam::create([
            'school_id' => $schoolA->id,
            'exam_code' => 'EX-1001',
            'academic_year' => '1446',
            'title' => 'اختبار الرياضيات الدوري الأول',
            'subject_name' => 'الرياضيات',
            'grade_name' => 'ثاني ثانوي',
            'exam_date' => now()->toDateString(),
            'duration_min' => 45,
            'status' => ExamStatus::PUBLISHED,
            'question_ids' => [],
            'total_points' => 20,
            'created_by' => $principalA->id,
        ]);

        SchoolExamSubmission::create([
            'school_id' => $schoolA->id,
            'exam_id' => $exam->id,
            'student_id' => $student->id,
            'student_name' => $student->name,
            'classroom_name' => $student->classroom,
            'answers' => [],
            'score' => 5,
            'max_score' => 20,
            'percentage' => 25,
            'passed' => false,
            'graded_by' => $principalA->id,
        ]);

        // Auto-scan creates 1 critical warning; running again is idempotent
        $this->actingAs($principalA)
            ->postJson('/principal/early-warning/auto-scan')
            ->assertOk()
            ->assertJsonPath('created', 1);

        $this->actingAs($principalA)
            ->postJson('/principal/early-warning/auto-scan')
            ->assertOk()
            ->assertJsonPath('created', 0);

        // Data endpoint reflects both warnings
        $this->actingAs($principalA)
            ->getJson('/principal/early-warning/data')
            ->assertOk()
            ->assertJsonPath('stats.total_alerts', 2)
            ->assertJsonPath('stats.high_critical', 2);

        // Notify parent via WhatsApp (sandbox mode)
        $notifyRes = $this->actingAs($principalA)
            ->postJson("/principal/early-warning/{$warningId}/notify")
            ->assertOk();
        $this->assertNotEmpty($notifyRes->json('parent_notified_at'));

        // Update status to resolved
        $this->actingAs($principalA)
            ->putJson("/principal/early-warning/{$warningId}", [
                'status' => WarningAlertStatus::RESOLVED->value,
            ])
            ->assertOk()
            ->assertJsonPath('warning.status', WarningAlertStatus::RESOLVED->value);

        // Cross-school isolation
        $this->actingAs($principalB)
            ->putJson("/principal/early-warning/{$warningId}", [
                'status' => WarningAlertStatus::OPEN->value,
            ])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->postJson("/principal/early-warning/{$warningId}/notify")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/early-warning/{$warningId}")
            ->assertForbidden();

        // Delete by owner
        $this->actingAs($principalA)
            ->deleteJson("/principal/early-warning/{$warningId}")
            ->assertOk();
    }

    public function test_school_media_crud_and_cross_school_isolation(): void
    {
        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/school-media')
            ->assertOk();

        $res = $this->actingAs($principalA)
            ->postJson('/principal/school-media', [
                'title' => 'تكريم الطلاب الفائزين في أولمبياد الرياضيات',
                'category' => 'إنجاز طلابي',
                'channel' => 'منصة X والإنستغرام',
                'publish_date' => '2026-12-14',
                'status' => MediaPostStatus::PUBLISHED->value,
                'content' => 'كرّم مدير المدرسة الطلاب المتأهلين للمرحلة الوطنية في أولمبياد الرياضيات.',
                'coordinator_name' => 'أ. سلطان الشهري',
            ])
            ->assertCreated();

        $postId = $res->json('post.id');

        $this->actingAs($principalA)
            ->getJson('/principal/school-media/records')
            ->assertOk()
            ->assertJsonPath('stats.total', 1)
            ->assertJsonPath('stats.published', 1);

        $this->actingAs($principalB)
            ->deleteJson("/principal/school-media/{$postId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/school-media/{$postId}")
            ->assertOk();
    }

    public function test_digital_library_upload_download_tracking_and_cross_school_isolation(): void
    {
        Storage::fake('public');

        [, $principalA] = $this->makePrincipal();
        [, $principalB] = $this->makePrincipal();

        $this->actingAs($principalA)
            ->get('/principal/digital-library')
            ->assertOk();

        $file = UploadedFile::fake()->create('physics-summary.pdf', 150, 'application/pdf');

        $res = $this->actingAs($principalA)
            ->post('/principal/digital-library', [
                'title' => 'ملخص الفيزياء الشامل للفصل الأول',
                'resource_type' => LibraryResourceType::BOOK->value,
                'subject_name' => 'الفيزياء',
                'grade_name' => 'ثالث ثانوي',
                'description' => 'ملخص شامل للقوانين والمسائل المحلولة.',
                'file' => $file,
            ], ['Accept' => 'application/json'])
            ->assertCreated();

        $resourceId = $res->json('resource.id');
        $resource = SchoolDigitalResource::findOrFail($resourceId);
        $this->assertNotNull($resource->file_path);
        Storage::disk('public')->assertExists($resource->file_path);

        $this->actingAs($principalA)
            ->getJson('/principal/digital-library/records')
            ->assertOk()
            ->assertJsonPath('stats.total_resources', 1);

        $this->actingAs($principalA)
            ->postJson("/principal/digital-library/{$resourceId}/download")
            ->assertOk()
            ->assertJsonPath('downloads_count', 1);

        $this->actingAs($principalB)
            ->postJson("/principal/digital-library/{$resourceId}/download")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/digital-library/{$resourceId}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/digital-library/{$resourceId}")
            ->assertOk();

        Storage::disk('public')->assertMissing($resource->file_path);
    }
}
