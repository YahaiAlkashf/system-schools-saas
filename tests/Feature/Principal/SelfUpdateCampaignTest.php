<?php

namespace Tests\Feature\Principal;

use App\Enums\SelfUpdateTargetType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SelfUpdateRequest;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SelfUpdateCampaignTest extends TestCase
{
    use RefreshDatabase;

    public function test_bulk_self_update_campaign_and_selective_bulk_approval_syncs_all_role_fields(): void
    {
        $school = School::create([
            'name' => 'مدرسة التحديث الذاتي',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $teacherUser = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أ. خالد القديم',
            'phone' => '0551111111',
        ]);
        Teacher::create([
            'school_id' => $school->id,
            'user_id' => $teacherUser->id,
            'subject' => 'رياضيات',
            'weekly_quota' => 20,
        ]);

        $vpUser = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
            'name' => 'أ. فهد الوكيل',
            'phone' => '0552222222',
        ]);
        VicePrincipal::create([
            'school_id' => $school->id,
            'user_id' => $vpUser->id,
            'vp_track' => 'الشؤون التعليمية',
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'academic_year' => '1447-1448',
            'name' => 'سالم الطالب',
            'grade' => 'أول ثانوي',
            'classroom' => 'أ',
            'parent_phone' => '0553333333',
        ]);

        // 1. Send bulk campaign to ALL members
        $bulkRes = $this->actingAs($principal)
            ->postJson('/principal/whatsapp/self-updates/bulk', [
                'scope' => 'all',
                'expires_days' => 7,
                'send_whatsapp' => false,
            ])
            ->assertCreated();

        $this->assertSame(3, $bulkRes->json('summary.sent'));

        $teacherReq = SelfUpdateRequest::where('target_type', SelfUpdateTargetType::TEACHER->value)->firstOrFail();
        $vpReq = SelfUpdateRequest::where('target_type', SelfUpdateTargetType::VICE_PRINCIPAL->value)->firstOrFail();
        $studentReq = SelfUpdateRequest::where('target_type', SelfUpdateTargetType::STUDENT->value)->firstOrFail();

        // 2. Teacher & Student submit updated full fields via public portal
        $this->postJson("/update/teacher/{$teacherReq->token}", [
            'name' => 'أ. خالد المحدّث',
            'phone' => '0559999999',
            'subject' => 'فيزياء',
            'qualification' => 'ماجستير',
            'weekly_quota' => 24,
        ])->assertOk();

        $this->postJson("/update/student/{$studentReq->token}", [
            'name' => 'سالم بن علي',
            'parent_phone' => '0558888888',
            'guardian_name' => 'علي العتيبي',
            'address' => 'حي النرجس - الرياض',
            'health_status' => 'سليم',
        ])->assertOk();

        $this->postJson("/update/vice_principal/{$vpReq->token}", [
            'name' => 'أ. فهد المحدّث',
            'qualification' => 'دكتوراه',
        ])->assertOk();

        // 3. Principal selectively bulk-approves ONLY teacher & student (leaving VP unapproved!)
        $this->actingAs($principal)
            ->postJson('/principal/whatsapp/self-updates/bulk-review', [
                'ids' => [$teacherReq->id, $studentReq->id],
                'action' => 'approve',
            ])
            ->assertOk()
            ->assertJsonPath('processed', 2);

        // Verify Teacher & User synced
        $this->assertSame('أ. خالد المحدّث', $teacherUser->fresh()->name);
        $this->assertSame('0559999999', $teacherUser->fresh()->phone);
        $this->assertSame('فيزياء', $teacherUser->teacher->fresh()->subject);
        $this->assertSame('ماجستير', $teacherUser->teacher->fresh()->qualification);
        $this->assertEquals(24, $teacherUser->teacher->fresh()->weekly_quota);

        // Verify Student synced
        $student->refresh();
        $this->assertSame('سالم بن علي', $student->name);
        $this->assertSame('0558888888', $student->parent_phone);
        $this->assertSame('علي العتيبي', $student->guardian_name);
        $this->assertSame('حي النرجس - الرياض', $student->address);

        // Verify VP was NOT touched because it wasn't selected
        $this->assertSame('أ. فهد الوكيل', $vpUser->fresh()->name);
    }
}
