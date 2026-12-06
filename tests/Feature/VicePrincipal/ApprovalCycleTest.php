<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ApprovalCycleTest extends TestCase
{
    use RefreshDatabase;

    private const SIGNATURE = 'data:image/png;base64,iVBORw0KGgo=';

    private function makeSchool(): School
    {
        return School::create(['name' => 'مدرسة الاعتماد', 'stage' => 'الثانوية', 'city' => 'جازان', 'is_active' => true]);
    }

    private function makeVicePrincipal(School $school, bool $withSignature = true): User
    {
        $user = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::VICE_PRINCIPAL]);

        if ($withSignature) {
            $user->forceFill(['signature_data' => self::SIGNATURE])->save();
        }

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => VpTrack::GENERAL,
            'job_number' => 'VP-A-'.$user->id,
        ]);

        return $user;
    }

    private function makePrincipal(School $school): User
    {
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);
        $principal->forceFill(['signature_data' => self::SIGNATURE])->save();

        return $principal;
    }

    private function makeRecord(School $school, User $vp, string $status = 'draft'): SchoolFormRecord
    {
        return SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vp->id,
            'department' => 'teaching_learning',
            'section' => 'performance-visits',
            'form_key' => SchoolFormKey::FORM_02_CLASSROOM_VISIT,
            'form_code' => '02',
            'title' => 'زيارة صفية',
            'status' => $status,
        ]);
    }

    public function test_full_two_stage_cycle_submit_then_approve_with_automatic_archive(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $principal = $this->makePrincipal($school);
        $record = $this->makeRecord($school, $vp);

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/submit", [])
            ->assertOk()
            ->assertJsonPath('message', 'تم رفع السجل لاعتماد مدير المدرسة.')
            ->assertJsonPath('data.records.0.status', 'pending_approval');

        $this->assertSame(SchoolFormStatus::PENDING_APPROVAL, $record->fresh()->status);
        $this->assertSame($vp->id, $record->fresh()->submitted_by);
        $this->assertNotNull($record->fresh()->vp_signed_at);

        // The principal sees the record in the approval inbox.
        $this->actingAs($principal)
            ->get('/principal/approvals')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Principal/Approvals')
                ->has('records', 1)
                ->where('records.0.status', 'pending_approval')
            );

        $this->actingAs($principal)
            ->postJson("/principal/approvals/{$record->id}/approve", ['notes' => 'معتمد'])
            ->assertOk()
            ->assertJsonPath('message', 'تم اعتماد السجل وأرشفته.');

        $fresh = $record->fresh();
        $this->assertSame(SchoolFormStatus::ISSUED, $fresh->status);
        $this->assertSame($principal->id, $fresh->approver_id);
        $this->assertNotNull($fresh->approved_at);
        $this->assertNotNull($fresh->archived_at, 'الاعتماد يؤرشف السجل تلقائياً');

        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $record->id,
            'action' => 'submitted',
            'to_status' => 'pending_approval',
        ]);
        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $record->id,
            'action' => 'approved',
            'to_status' => 'issued',
        ]);
        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $record->id,
            'action' => 'archived',
        ]);
    }

    public function test_principal_return_sends_the_record_back_and_the_vice_principal_resubmits(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $principal = $this->makePrincipal($school);
        $record = $this->makeRecord($school, $vp, 'pending_approval');

        $this->actingAs($principal)
            ->postJson("/principal/approvals/{$record->id}/return", [])
            ->assertStatus(422)
            ->assertJsonValidationErrors('notes');

        $this->actingAs($principal)
            ->postJson("/principal/approvals/{$record->id}/return", ['notes' => 'يرجى استكمال بيانات الزيارة.'])
            ->assertOk()
            ->assertJsonPath('message', 'تمت إعادة السجل للوكيل بملاحظاتك.');

        $this->assertSame(SchoolFormStatus::RETURNED, $record->fresh()->status);
        $this->assertSame('يرجى استكمال بيانات الزيارة.', $record->fresh()->review_notes);

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/submit", [])
            ->assertOk();

        $this->assertSame(SchoolFormStatus::PENDING_APPROVAL, $record->fresh()->status);
    }

    public function test_only_the_principal_can_close_or_refer_a_record(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $principal = $this->makePrincipal($school);
        $record = $this->makeRecord($school, $vp, 'issued');

        // The vice principal has no route for close or refer at all.
        $this->actingAs($vp)->postJson("/vice-principal/approvals/{$record->id}/close", [])->assertNotFound();
        $this->actingAs($vp)->postJson("/principal/approvals/{$record->id}/close", [])->assertForbidden();

        $this->actingAs($principal)
            ->postJson("/principal/approvals/{$record->id}/close")
            ->assertOk();

        $this->assertSame(SchoolFormStatus::CLOSED_OR_ARCHIVED, $record->fresh()->status);

        $second = $this->makeRecord($school, $vp, 'issued');
        $this->actingAs($principal)
            ->postJson("/principal/approvals/{$second->id}/refer", ['notes' => 'لإدارة التعليم'])
            ->assertOk();

        $this->assertSame(SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT, $second->fresh()->status);
    }

    public function test_manual_archive_works_and_never_duplicates(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $record = $this->makeRecord($school, $vp, 'issued');

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/archive")
            ->assertOk()
            ->assertJsonPath('message', 'تمت أرشفة السجل.');

        $this->assertNotNull($record->fresh()->archived_at);

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/archive")
            ->assertStatus(422);
    }

    public function test_a_vice_principal_without_a_signature_cannot_submit(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school, false);
        $record = $this->makeRecord($school, $vp);

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/submit", [])
            ->assertStatus(422)
            ->assertJsonPath('message', 'يرجى حفظ توقيعك اليدوي في الإعدادات أو رسمه قبل رفع النموذج للاعتماد.');

        // A signature drawn for this transaction is accepted instead.
        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/submit", ['signature_data' => self::SIGNATURE])
            ->assertOk();
    }

    public function test_vice_principal_cannot_touch_a_colleagues_record(): void
    {
        $school = $this->makeSchool();
        $owner = $this->makeVicePrincipal($school);
        $colleague = $this->makeVicePrincipal($school);
        $record = $this->makeRecord($school, $owner);

        $this->actingAs($colleague)
            ->postJson("/vice-principal/approvals/{$record->id}/submit", [])
            ->assertForbidden();

        $this->actingAs($colleague)
            ->postJson("/vice-principal/approvals/{$record->id}/signature-links", ['signer_name' => 'أ. محمد'])
            ->assertForbidden();
    }

    public function test_drafts_never_reach_the_principal_inbox(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $principal = $this->makePrincipal($school);

        $this->makeRecord($school, $vp, 'draft');

        $this->actingAs($principal)
            ->getJson('/principal/approvals')
            ->assertOk()
            ->assertJsonCount(0, 'records');
    }
}
