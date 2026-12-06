<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\SchoolFormKey;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FormRecordTest extends TestCase
{
    use RefreshDatabase;

    private function makeSchool(string $name = 'مدرسة الاختبار', array $extra = []): School
    {
        return School::create(array_merge([
            'name' => $name,
            'stage' => 'الثانوية',
            'city' => 'جازان',
            'is_active' => true,
        ], $extra));
    }

    private function makeVicePrincipal(School $school): User
    {
        $user = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::VICE_PRINCIPAL]);

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => VpTrack::GENERAL,
            'job_number' => 'VP-F-'.$user->id,
        ]);

        return $user;
    }

    private function recordPayload(array $override = []): array
    {
        return array_merge([
            'form_key' => SchoolFormKey::FORM_02_CLASSROOM_VISIT->value,
            'status' => 'draft',
            'header_meta' => ['schoolName' => 'مدرسة الاختبار'],
            'payload' => ['fields' => ['teacher' => 'أ. سعد']],
        ], $override);
    }

    public function test_menu_page_and_single_form_page_render_the_forms_component(): void
    {
        $school = $this->makeSchool('مدرسة الوكيل', ['education_department_name' => 'إدارة تعليم جازان']);
        $vp = $this->makeVicePrincipal($school);

        $this->actingAs($vp)
            ->get(route('vice-principal.educational.classroom-follow-up'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Forms')
                ->where('pageKey', 'educational.classroom-follow-up')
                ->where('headerDefaults.schoolName', 'مدرسة الوكيل')
                ->where('headerDefaults.regionName', 'إدارة تعليم جازان')
                ->where('confidentialityOptions.confidential', 'سري')
                ->where('confidentialityOptions.not_confidential', 'غير سري')
                ->has('channelOptions', 5)
            );

        $this->actingAs($vp)
            ->get(route('vice-principal.forms.show', ['formKey' => SchoolFormKey::FORM_02_CLASSROOM_VISIT->value]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Forms')
                ->where('formKey', SchoolFormKey::FORM_02_CLASSROOM_VISIT->value)
            );

        $this->actingAs($vp)->get('/vice-principal/forms/not_a_real_form')->assertNotFound();
    }

    public function test_header_falls_back_to_the_city_when_no_department_name_is_saved(): void
    {
        $vp = $this->makeVicePrincipal($this->makeSchool());

        $this->actingAs($vp)
            ->get(route('vice-principal.plans.school-improvement'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('headerDefaults.regionName', 'إدارة التعليم بمنطقة جازان')
            );
    }

    public function test_vice_principal_saves_a_draft_with_governance_fields_and_history(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);

        $response = $this->actingAs($vp)
            ->postJson('/vice-principal/forms-api/records', $this->recordPayload([
                'confidentiality_level' => 'confidential',
                'documentation_channel' => 'noor',
                'priority' => 'high',
                'due_date' => '2026-12-20',
                'reference' => '1448/12/45',
            ]))
            ->assertCreated()
            ->assertJsonPath('record.status', 'draft')
            ->assertJsonPath('record.confidentiality_level', 'confidential')
            ->assertJsonPath('record.is_confidential', true)
            ->assertJsonPath('record.documentation_channel', 'noor');

        $id = $response->json('record.id');

        $this->assertDatabaseHas('school_form_records', [
            'id' => $id,
            'school_id' => $school->id,
            'created_by' => $vp->id,
            'reference' => '1448/12/45',
        ]);
        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $id,
            'user_id' => $vp->id,
            'action' => 'created',
            'to_status' => 'draft',
        ]);

        $this->actingAs($vp)
            ->putJson("/vice-principal/forms-api/records/{$id}", $this->recordPayload([
                'status' => 'in_progress',
                'confidentiality_level' => 'not_confidential',
            ]))
            ->assertOk()
            ->assertJsonPath('record.status', 'in_progress')
            ->assertJsonPath('record.is_confidential', false);

        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $id,
            'action' => 'updated',
            'from_status' => 'draft',
            'to_status' => 'in_progress',
        ]);
    }

    public function test_confidentiality_accepts_only_the_two_values_and_channels_are_limited(): void
    {
        $vp = $this->makeVicePrincipal($this->makeSchool());

        $this->actingAs($vp)
            ->postJson('/vice-principal/forms-api/records', $this->recordPayload(['confidentiality_level' => 'limited']))
            ->assertStatus(422)
            ->assertJsonValidationErrors('confidentiality_level');

        $this->actingAs($vp)
            ->postJson('/vice-principal/forms-api/records', $this->recordPayload(['documentation_channel' => 'whatsapp']))
            ->assertStatus(422)
            ->assertJsonValidationErrors('documentation_channel');
    }

    public function test_vice_principal_cannot_issue_a_record_directly(): void
    {
        $vp = $this->makeVicePrincipal($this->makeSchool());

        $this->actingAs($vp)
            ->postJson('/vice-principal/forms-api/records', $this->recordPayload(['status' => 'issued']))
            ->assertStatus(422)
            ->assertJsonValidationErrors('status');
    }

    public function test_only_the_owner_can_edit_or_delete_and_other_schools_are_blocked(): void
    {
        $schoolA = $this->makeSchool('مدرسة أ');
        $schoolB = $this->makeSchool('مدرسة ب');
        $owner = $this->makeVicePrincipal($schoolA);
        $colleague = $this->makeVicePrincipal($schoolA);
        $outsider = $this->makeVicePrincipal($schoolB);

        $id = $this->actingAs($owner)
            ->postJson('/vice-principal/forms-api/records', $this->recordPayload())
            ->json('record.id');

        $this->actingAs($colleague)
            ->putJson("/vice-principal/forms-api/records/{$id}", $this->recordPayload())
            ->assertForbidden();
        $this->actingAs($colleague)->deleteJson("/vice-principal/forms-api/records/{$id}")->assertForbidden();

        $this->actingAs($outsider)->getJson("/vice-principal/forms-api/records/{$id}")->assertForbidden();
        $this->actingAs($outsider)
            ->putJson("/vice-principal/forms-api/records/{$id}", $this->recordPayload())
            ->assertForbidden();

        // A record that left the draft stage is locked for its owner too.
        SchoolFormRecord::whereKey($id)->update(['status' => 'pending_approval']);
        $this->actingAs($owner)
            ->putJson("/vice-principal/forms-api/records/{$id}", $this->recordPayload())
            ->assertForbidden();

        SchoolFormRecord::whereKey($id)->update(['status' => 'draft']);
        $this->actingAs($owner)->deleteJson("/vice-principal/forms-api/records/{$id}")->assertOk();
    }

    public function test_list_returns_school_records_with_edit_flags(): void
    {
        $school = $this->makeSchool();
        $owner = $this->makeVicePrincipal($school);
        $colleague = $this->makeVicePrincipal($school);

        $this->actingAs($owner)->postJson('/vice-principal/forms-api/records', $this->recordPayload())->assertCreated();

        $this->actingAs($colleague)
            ->getJson('/vice-principal/forms-api/records?form_key='.SchoolFormKey::FORM_02_CLASSROOM_VISIT->value)
            ->assertOk()
            ->assertJsonCount(1, 'records')
            ->assertJsonPath('records.0.can_edit', false)
            ->assertJsonPath('counts.all', 1);
    }

    public function test_principal_can_save_the_school_header_name_once(): void
    {
        $school = $this->makeSchool();
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        $this->actingAs($principal)
            ->putJson('/principal/settings/header', ['education_department_name' => 'إدارة تعليم جازان'])
            ->assertOk()
            ->assertJsonPath('education_department_name', 'إدارة تعليم جازان');

        $this->assertSame('إدارة تعليم جازان', $school->fresh()->education_department_name);

        $vp = $this->makeVicePrincipal($school);
        $this->actingAs($vp)->putJson('/principal/settings/header', ['education_department_name' => 'x'])->assertForbidden();
    }
}
