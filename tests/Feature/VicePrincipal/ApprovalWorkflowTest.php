<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ApprovalWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolWithPrincipalAndVp(string $name = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $name,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,PRINCIPAL_SIG',
        ]);

        $vp = User::factory()->create([
            'role' => UserRole::VICE_PRINCIPAL,
            'school_id' => $school->id,
            'signature_data' => 'data:image/png;base64,VP_SIG',
        ]);

        VicePrincipal::create([
            'school_id' => $school->id,
            'user_id' => $vp->id,
            'vp_track' => 'academic',
            'is_active' => true,
        ]);

        return [$school, $principal, $vp];
    }

    public function test_full_approval_workflow_from_vp_submit_to_return_resubmit_and_principal_approve(): void
    {
        [, $principal, $vp] = $this->createSchoolWithPrincipalAndVp();

        // 1. Both Inertia pages render cleanly
        $this->actingAs($vp)
            ->get('/vice-principal/approvals')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('VicePrincipal/Approvals'));

        $this->actingAs($principal)
            ->get('/principal/approvals')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Principal/Approvals'));

        // 2. VP submits a form for approval
        $storeRes = $this->actingAs($vp)->postJson('/vice-principal/forms/records', [
            'form_key' => SchoolFormKey::VP_12_GRADE_MODIFICATION->value,
            'status' => SchoolFormStatus::PENDING_APPROVAL->value,
            'subject_name' => 'أحمد محمد',
            'payload' => ['fields' => ['student_name' => 'أحمد محمد']],
        ]);

        $storeRes->assertCreated()
            ->assertJsonPath('record.status', SchoolFormStatus::PENDING_APPROVAL->value);

        $recordId = $storeRes->json('record.id');

        // 3. Principal sees it in pending queue
        $this->actingAs($principal)
            ->getJson('/principal/approvals/records?status=pending_approval')
            ->assertOk()
            ->assertJsonPath('counts.pending_approval', 1)
            ->assertJsonPath('records.0.id', $recordId);

        // 4. Returning without review_notes fails validation (422)
        $this->actingAs($principal)
            ->postJson("/principal/approvals/records/{$recordId}/return", [
                'review_notes' => '',
            ])
            ->assertStatus(422);

        // 5. Principal returns the record with a note
        $this->actingAs($principal)
            ->postJson("/principal/approvals/records/{$recordId}/return", [
                'review_notes' => 'يرجى إرفاق صورة ورقة الإجابة قبل الاعتماد.',
            ])
            ->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::RETURNED->value);

        // 6. VP sees the returned record with the Principal's note
        $this->actingAs($vp)
            ->getJson('/vice-principal/approvals/records?status=returned')
            ->assertOk()
            ->assertJsonPath('counts.returned', 1)
            ->assertJsonPath('records.0.review_notes', 'يرجى إرفاق صورة ورقة الإجابة قبل الاعتماد.');

        // 7. VP edits and resubmits for approval
        $this->actingAs($vp)
            ->putJson("/vice-principal/forms/records/{$recordId}", [
                'form_key' => SchoolFormKey::VP_12_GRADE_MODIFICATION->value,
                'status' => SchoolFormStatus::PENDING_APPROVAL->value,
                'subject_name' => 'أحمد محمد',
                'payload' => ['fields' => ['student_name' => 'أحمد محمد', 'grade_after' => '38/40']],
            ])
            ->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::PENDING_APPROVAL->value);

        // 8. Principal approves the record
        $this->actingAs($principal)
            ->postJson("/principal/approvals/records/{$recordId}/approve")
            ->assertOk()
            ->assertJsonPath('record.status', SchoolFormStatus::ISSUED->value);

        $record = SchoolFormRecord::findOrFail($recordId);
        $this->assertSame(SchoolFormStatus::ISSUED, $record->status);
        $this->assertSame($principal->id, $record->approved_by);
        $this->assertNotNull($record->approved_at);
        $this->assertNotNull($record->issued_at);
        $this->assertSame('data:image/png;base64,VP_SIG', $record->submitter_signature);
        $this->assertSame('data:image/png;base64,PRINCIPAL_SIG', $record->approver_signature);

        // 9. VP show endpoint returns both signatures for A4 dual-signature printing
        $this->actingAs($vp)
            ->getJson("/vice-principal/approvals/records/{$recordId}")
            ->assertOk()
            ->assertJsonPath('record.submitter_signature', 'data:image/png;base64,VP_SIG')
            ->assertJsonPath('record.approver_signature', 'data:image/png;base64,PRINCIPAL_SIG');
    }

    public function test_principal_cannot_approve_or_return_other_school_record(): void
    {
        [, $principalA] = $this->createSchoolWithPrincipalAndVp('مدرسة أ');
        [, , $vpB] = $this->createSchoolWithPrincipalAndVp('مدرسة ب');

        $recordB = $this->actingAs($vpB)->postJson('/vice-principal/forms/records', [
            'form_key' => SchoolFormKey::VP_08_OPEN_EXAM_ENVELOPES->value,
            'status' => SchoolFormStatus::PENDING_APPROVAL->value,
        ])->assertCreated()->json('record.id');

        $this->actingAs($principalA)
            ->getJson("/principal/approvals/records/{$recordB}")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->postJson("/principal/approvals/records/{$recordB}/approve")
            ->assertForbidden();

        $this->actingAs($principalA)
            ->postJson("/principal/approvals/records/{$recordB}/return", [
                'review_notes' => 'محاولة غير مصرح بها',
            ])
            ->assertForbidden();
    }
}
