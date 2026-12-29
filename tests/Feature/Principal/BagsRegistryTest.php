<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolBagRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BagsRegistryTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_exposes_14_bags_137_subbags_and_892_records(): void
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك للسجل الشامل',
            'email' => 'registry-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get('/principal/bags-registry')
            ->assertOk();

        $this->actingAs($principal)
            ->getJson('/principal/bags-registry/catalog')
            ->assertOk()
            ->assertJsonPath('summary.main_bags', 14)
            ->assertJsonPath('summary.sub_bags', 137)
            ->assertJsonPath('summary.records', 892);
    }

    public function test_principal_can_create_update_approve_and_delete_bag_record_with_tenant_isolation(): void
    {
        $schoolA = School::create([
            'name' => 'مدرسة أ',
            'email' => 'a-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);
        $schoolB = School::create([
            'name' => 'مدرسة ب',
            'email' => 'b-' . uniqid() . '@example.test',
            'is_active' => true,
        ]);

        $principalA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::PRINCIPAL]);
        $principalB = User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::PRINCIPAL]);

        $res = $this->actingAs($principalA)
            ->postJson('/principal/bags-registry/records', [
                'bag_id' => '01',
                'subbag_id' => '01-01',
                'record_code' => '01-01-01',
                'record_title' => 'سجل بيانات المدرسة الأساسية',
                'academic_year' => '1448هـ',
                'status' => 'draft',
                'summary' => 'تحديث بيانات المدرسة',
                'rows' => [
                    ['item' => 'الرقم الوزاري', 'details' => '12345', 'owner' => 'القائد', 'status' => 'مكتمل'],
                ],
            ])
            ->assertCreated();

        $recordId = (int) $res->json('record.id');

        // School B cannot edit or delete School A's record
        $this->actingAs($principalB)
            ->putJson("/principal/bags-registry/records/{$recordId}", ['status' => 'approved'])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/bags-registry/records/{$recordId}")
            ->assertForbidden();

        // School A approves and deletes its own record
        $this->actingAs($principalA)
            ->putJson("/principal/bags-registry/records/{$recordId}", ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('record.status', 'approved');

        $this->actingAs($principalA)
            ->deleteJson("/principal/bags-registry/records/{$recordId}")
            ->assertOk();

        $this->assertNull(SchoolBagRecord::find($recordId));
    }
}
