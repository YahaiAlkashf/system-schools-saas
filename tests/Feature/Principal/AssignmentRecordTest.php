<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\AssignmentRecord;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AssignmentRecordTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_principal_can_save_draft_and_issue_assignment_record(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        // 1. Save as draft (name & national_id optional in draft)
        $draftResponse = $this->actingAs($principal)->postJson('/principal/task-assignments', [
            'template_key' => 'admin_secretary',
            'status' => 'draft',
            'assignee_name' => 'أحمد السبيعي',
            'school_name' => $school->name,
            'payload' => ['template_title' => 'تكليف سكرتير'],
        ]);

        $draftResponse->assertStatus(201)
            ->assertJsonPath('record.status', 'draft')
            ->assertJsonPath('record.issued_at', null);

        $recordId = $draftResponse->json('record.id');

        // 2. Issuing without national_id fails validation
        $invalidIssue = $this->actingAs($principal)->putJson("/principal/task-assignments/{$recordId}", [
            'template_key' => 'admin_secretary',
            'status' => 'issued',
            'assignee_name' => 'أحمد السبيعي',
            'national_id' => null,
        ]);

        $invalidIssue->assertStatus(422)
            ->assertJsonValidationErrors(['national_id']);

        // 3. Issuing with required fields succeeds and sets issued_at
        $issueResponse = $this->actingAs($principal)->putJson("/principal/task-assignments/{$recordId}", [
            'template_key' => 'admin_secretary',
            'status' => 'issued',
            'assignee_name' => 'أحمد السبيعي',
            'national_id' => '1012345678',
            'issue_day' => 'الأحد',
            'issue_date' => '1447/01/05',
            'academic_year' => '1447',
            'duration' => 'عام دراسي',
            'region_name' => 'بمنطقة الرياض',
            'school_name' => $school->name,
            'principal_name' => $principal->name,
        ]);

        $issueResponse->assertOk()
            ->assertJsonPath('record.status', 'issued')
            ->assertJsonPath('record.national_id', '1012345678');

        $this->assertNotNull($issueResponse->json('record.issued_at'));
    }

    public function test_principal_can_list_filter_and_soft_delete_own_records(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $draft = AssignmentRecord::create([
            'school_id' => $school->id,
            'created_by' => $principal->id,
            'template_key' => 'admin_secretary',
            'status' => 'draft',
            'assignee_name' => 'سعد القحطاني',
            'national_id' => '1099887766',
        ]);

        $issued = AssignmentRecord::create([
            'school_id' => $school->id,
            'created_by' => $principal->id,
            'template_key' => 'vice_principal_educational',
            'status' => 'issued',
            'assignee_name' => 'خالد الدوسري',
            'national_id' => '1011223344',
            'issued_at' => now(),
        ]);

        // List all
        $this->actingAs($principal)
            ->getJson('/principal/task-assignments')
            ->assertOk()
            ->assertJsonPath('counts.all', 2)
            ->assertJsonPath('counts.draft', 1)
            ->assertJsonPath('counts.issued', 1);

        // Filter by status & search
        $this->actingAs($principal)
            ->getJson('/principal/task-assignments?status=issued&search=الدوسري')
            ->assertOk()
            ->assertJsonCount(1, 'records')
            ->assertJsonPath('records.0.id', $issued->id);

        // Soft delete
        $this->actingAs($principal)
            ->deleteJson("/principal/task-assignments/{$draft->id}")
            ->assertOk();

        $this->assertSoftDeleted('assignment_records', ['id' => $draft->id]);
    }

    public function test_principal_cannot_access_or_modify_other_school_records(): void
    {
        [$schoolA, $principalA] = $this->createPrincipalWithSchool('المدرسة الأولى');
        [$schoolB, $principalB] = $this->createPrincipalWithSchool('المدرسة الثانية');

        $recordA = AssignmentRecord::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'template_key' => 'school_guard',
            'status' => 'issued',
            'assignee_name' => 'موظف المدرسة الأولى',
            'national_id' => '1055443322',
            'issued_at' => now(),
        ]);

        // Principal B sees 0 records in list
        $this->actingAs($principalB)
            ->getJson('/principal/task-assignments')
            ->assertOk()
            ->assertJsonCount(0, 'records');

        // Principal B gets 403 on show, update, delete
        $this->actingAs($principalB)->getJson("/principal/task-assignments/{$recordA->id}")->assertForbidden();
        $this->actingAs($principalB)->putJson("/principal/task-assignments/{$recordA->id}", [
            'template_key' => 'school_guard',
            'status' => 'draft',
        ])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/task-assignments/{$recordA->id}")->assertForbidden();
    }

    public function test_invalid_template_key_enum_is_rejected(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->postJson('/principal/task-assignments', [
                'template_key' => 'non_existent_template',
                'status' => 'draft',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['template_key']);
    }
}
