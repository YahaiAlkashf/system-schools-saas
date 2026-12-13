<?php

namespace Tests\Feature\Principal;

use App\Enums\AssetCategory;
use App\Enums\AssetCondition;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAsset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolAssetTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الأصول'): array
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

    public function test_principal_can_view_assets_page(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->get('/principal/finance/assets')
            ->assertOk();
    }

    public function test_principal_can_crud_school_assets_with_auto_tag_and_export_csv(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $custodian = User::factory()->create([
            'school_id' => $school->id,
            'name' => 'سعد أمين المصادر',
            'role' => UserRole::TEACHER,
        ]);

        // 1. Store Asset
        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/finance/assets', [
                'name' => 'جهاز بروجيكتور Epson',
                'category' => AssetCategory::IT_DEVICES->value,
                'serial_number' => 'EPS-998877',
                'condition' => AssetCondition::EXCELLENT->value,
                'quantity' => 2,
                'unit_value' => 2500,
                'location' => 'معمل الحاسب 1',
                'custodian_user_id' => $custodian->id,
                'acquired_at' => '2026-12-01',
            ])
            ->assertCreated();

        $assetId = $storeRes->json('asset.id');
        $assetTag = $storeRes->json('asset.asset_tag');
        $this->assertStringStartsWith("AST-{$school->id}-", $assetTag);

        // 2. List & verify stats (2 items * 2500 = 5000)
        $listRes = $this->actingAs($principal)
            ->getJson('/principal/finance/assets/records')
            ->assertOk();

        $this->assertEquals(1, $listRes->json('stats.total_items'));
        $this->assertEquals(2, $listRes->json('stats.total_quantity'));
        $this->assertEquals(5000.0, (float) $listRes->json('stats.total_value'));

        // 3. Update condition to NEEDS_MAINTENANCE
        $this->actingAs($principal)
            ->putJson("/principal/finance/assets/{$assetId}", [
                'condition' => AssetCondition::NEEDS_MAINTENANCE->value,
            ])
            ->assertOk()
            ->assertJsonPath('asset.condition', AssetCondition::NEEDS_MAINTENANCE->value);

        // 4. CSV Export
        $this->actingAs($principal)
            ->get('/principal/finance/assets/export')
            ->assertOk();

        // 5. Delete Asset
        $this->actingAs($principal)
            ->deleteJson("/principal/finance/assets/{$assetId}")
            ->assertOk();
    }

    public function test_principal_cannot_update_or_delete_other_school_asset(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('المدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('المدرسة ب');

        $asset = SchoolAsset::create([
            'school_id' => $schoolA->id,
            'asset_tag' => "AST-{$schoolA->id}-2026-0001",
            'name' => 'طابعة ليزر HP',
            'category' => AssetCategory::IT_DEVICES,
            'condition' => AssetCondition::GOOD,
            'quantity' => 1,
            'unit_value' => 1200,
        ]);

        $this->actingAs($principalB)
            ->putJson("/principal/finance/assets/{$asset->id}", [
                'condition' => AssetCondition::DAMAGED_RETURN->value,
            ])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/finance/assets/{$asset->id}")
            ->assertForbidden();
    }
}
