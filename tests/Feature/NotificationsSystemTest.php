<?php

namespace Tests\Feature;

use App\Enums\PlatformNotificationType;
use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolFormRecord;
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
}
