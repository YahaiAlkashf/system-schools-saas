<?php

namespace Tests\Feature;

use App\Enums\PlatformNotificationType;
use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\TeacherAbsenceInquiry;
use App\Models\User;
use App\Services\SchoolNotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationsSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_approval_submission_and_decision_notify_principal_and_submitter(): void
    {
        $school = School::create([
            'name' => 'مدرسة الاختبار',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'مدير المدرسة',
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
            'name' => 'وكيل المدرسة',
        ]);

        $firstKey = SchoolFormKey::cases()[0];

        $record = SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vp->id,
            'submitted_by' => $vp->id,
            'submitted_at' => now(),
            'department' => $firstKey->department()->value,
            'section' => $firstKey->section(),
            'form_key' => $firstKey->value,
            'form_code' => $firstKey->code(),
            'title' => 'نموذج اعتماد الجدول',
            'status' => SchoolFormStatus::PENDING_APPROVAL,
        ]);

        $service = app(SchoolNotificationService::class);

        // 1. Submitter notifies Principal
        $service->notifyPrincipalsOfFormSubmission($record, $vp);

        $principalList = $this->actingAs($principal)->getJson('/notifications');
        $principalList->assertOk()
            ->assertJsonPath('unread_count', 1)
            ->assertJsonPath('notifications.0.type', PlatformNotificationType::APPROVAL_SUBMITTED->value)
            ->assertJsonPath('notifications.0.url', '/principal/approvals');

        // Mark read for principal
        $notifId = $principalList->json('notifications.0.id');
        $this->actingAs($principal)
            ->postJson("/notifications/{$notifId}/read")
            ->assertOk()
            ->assertJsonPath('unread_count', 0);

        // 2. Principal decision notifies VP
        $service->notifySubmitterOfFormDecision($record, $principal, true);

        $vpList = $this->actingAs($vp)->getJson('/notifications');
        $vpList->assertOk()
            ->assertJsonPath('unread_count', 1)
            ->assertJsonPath('notifications.0.type', PlatformNotificationType::APPROVAL_APPROVED->value)
            ->assertJsonPath('notifications.0.url', '/vice-principal/approvals');

        // Mark all read for VP
        $this->actingAs($vp)
            ->postJson('/notifications/mark-all-read')
            ->assertOk()
            ->assertJsonPath('unread_count', 0);
    }

    public function test_teacher_absence_inquiry_reply_notifies_the_exact_sender_principal_or_vp(): void
    {
        $school = School::create([
            'name' => 'مدرسة الاختبار',
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'name' => 'مدير المدرسة',
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
            'name' => 'وكيل المدرسة',
        ]);

        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أحمد المعلم',
        ]);

        // Case 1: Inquiry sent by Principal
        $principalInquiry = TeacherAbsenceInquiry::create([
            'school_id' => $school->id,
            'teacher_id' => $teacher->id,
            'created_by' => $principal->id,
            'inquiry_number' => 'INQ-2026-0001',
            'token' => 'token-principal-123',
            'inquiry_type' => TeacherInquiryType::FULL_DAY_ABSENCE,
            'incident_date' => now()->toDateString(),
            'status' => TeacherInquiryStatus::PENDING_TEACHER,
        ]);

        $this->postJson('/absence-inquiry/token-principal-123', [
            'teacher_excuse' => 'ظرف صحي طارئ ومرفق التقرير الطبي.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])->assertOk();

        $this->actingAs($principal)->getJson('/notifications')
            ->assertOk()
            ->assertJsonPath('unread_count', 1)
            ->assertJsonPath('notifications.0.type', PlatformNotificationType::ABSENCE_INQUIRY_TEACHER_SUBMITTED->value)
            ->assertJsonPath('notifications.0.url', '/principal/approvals');

        $this->actingAs($vp)->getJson('/notifications')
            ->assertOk()
            ->assertJsonPath('unread_count', 0);

        // Case 2: Inquiry sent by Vice Principal
        $vpInquiry = TeacherAbsenceInquiry::create([
            'school_id' => $school->id,
            'teacher_id' => $teacher->id,
            'created_by' => $vp->id,
            'inquiry_number' => 'INQ-2026-0002',
            'token' => 'token-vp-456',
            'inquiry_type' => TeacherInquiryType::CLASS_LATENESS,
            'incident_date' => now()->toDateString(),
            'status' => TeacherInquiryStatus::PENDING_TEACHER,
        ]);

        $this->postJson('/absence-inquiry/token-vp-456', [
            'teacher_excuse' => 'تأخرت بسبب ازدحام مروري طارئ.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])->assertOk();

        $this->actingAs($vp)->getJson('/notifications')
            ->assertOk()
            ->assertJsonPath('unread_count', 1)
            ->assertJsonPath('notifications.0.type', PlatformNotificationType::ABSENCE_INQUIRY_TEACHER_SUBMITTED->value)
            ->assertJsonPath('notifications.0.url', '/vice-principal/school-affairs/attendance-inquiries');

        // Principal unread count remains 1 (not notified for VP's inquiry)
        $this->actingAs($principal)->getJson('/notifications')
            ->assertOk()
            ->assertJsonPath('unread_count', 1);
    }
}
