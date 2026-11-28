<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\CommitteeRecord;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommitteeRecordTest extends TestCase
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

    public function test_principal_can_crud_committee_records_and_fetch_staff_options(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        User::factory()->create([
            'school_id' => $school->id,
            'name' => 'أحمد المعلم',
            'role' => UserRole::TEACHER,
        ]);

        // 1. Staff autocomplete endpoint
        $this->actingAs($principal)
            ->getJson('/principal/planning-governance/councils-committees/staff')
            ->assertOk()
            ->assertJsonCount(2, 'staff');

        // 2. Store draft
        $storeRes = $this->actingAs($principal)->postJson('/principal/planning-governance/councils-committees', [
            'template_key' => 'excellence_committee',
            'title' => 'لجنة التميز',
            'academic_year' => '1448هـ',
            'status' => 'draft',
            'school_name' => $school->name,
            'principal_name' => $principal->name,
            'members' => [
                ['name' => $principal->name, 'jobTitle' => 'مدير المدرسة', 'role' => 'رئيساً'],
                ['name' => 'أحمد المعلم', 'jobTitle' => 'معلم', 'role' => 'عضواً'],
            ],
            'duties' => ['إعداد الخطة التشغيلية للمدرسة.'],
        ]);

        $storeRes->assertStatus(201)
            ->assertJsonPath('record.status', 'draft')
            ->assertJsonPath('record.members_count', 2)
            ->assertJsonPath('record.issued_at', null);

        $recordId = $storeRes->json('record.id');

        // 3. Issue on update
        $updateRes = $this->actingAs($principal)->putJson("/principal/planning-governance/councils-committees/{$recordId}", [
            'template_key' => 'excellence_committee',
            'title' => 'لجنة التميز',
            'academic_year' => '1448هـ',
            'status' => 'issued',
            'members' => [
                ['name' => $principal->name, 'jobTitle' => 'مدير المدرسة', 'role' => 'رئيساً'],
            ],
            'duties' => ['إعداد الخطة التشغيلية للمدرسة.'],
        ]);

        $updateRes->assertOk()
            ->assertJsonPath('record.status', 'issued')
            ->assertJsonPath('record.members_count', 1);

        $this->assertNotNull($updateRes->json('record.issued_at'));

        // 4. List & filter
        $this->actingAs($principal)
            ->getJson('/principal/planning-governance/councils-committees?status=issued&search=التميز')
            ->assertOk()
            ->assertJsonPath('counts.all', 1)
            ->assertJsonPath('counts.issued', 1)
            ->assertJsonCount(1, 'records');

        // 5. Soft delete
        $this->actingAs($principal)
            ->deleteJson("/principal/planning-governance/councils-committees/{$recordId}")
            ->assertOk();

        $this->assertSoftDeleted('committee_records', ['id' => $recordId]);
    }

    public function test_invalid_committee_template_key_is_rejected(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->postJson('/principal/planning-governance/councils-committees', [
                'template_key' => 'unknown_committee',
                'title' => 'لجنة غير موجودة',
                'academic_year' => '1448هـ',
                'status' => 'draft',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['template_key']);
    }

    public function test_principal_cannot_access_other_school_committee_records(): void
    {
        [$schoolA, $principalA] = $this->createPrincipalWithSchool('مدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('مدرسة ب');

        $recordA = CommitteeRecord::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'template_key' => 'school_fund_team',
            'title' => 'فريق الصندوق المدرسي',
            'academic_year' => '1448هـ',
            'status' => 'issued',
            'issued_at' => now(),
        ]);

        $this->actingAs($principalB)
            ->getJson('/principal/planning-governance/councils-committees')
            ->assertOk()
            ->assertJsonCount(0, 'records');

        $this->actingAs($principalB)->getJson("/principal/planning-governance/councils-committees/{$recordA->id}")->assertForbidden();
        $this->actingAs($principalB)->putJson("/principal/planning-governance/councils-committees/{$recordA->id}", [
            'template_key' => 'school_fund_team',
            'title' => 'فريق الصندوق المدرسي',
            'academic_year' => '1448هـ',
            'status' => 'draft',
        ])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/planning-governance/councils-committees/{$recordA->id}")->assertForbidden();
    }
}
