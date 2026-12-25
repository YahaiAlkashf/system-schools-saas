<?php

namespace Tests\Feature\Principal;

use App\Enums\EducationTrackType;
use App\Enums\EducationType;
use App\Enums\SchoolSector;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SchoolComplexSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_create_complex_school_with_ministry_code_and_branches(): void
    {
        $superAdmin = User::factory()->create(['role' => UserRole::SUPER_ADMIN]);

        $res = $this->actingAs($superAdmin)->postJson('/super-admin/schools', [
            'name' => 'مجمع الرواد التعليمي',
            'ministry_code' => '441200',
            'is_complex' => true,
            'education_type' => EducationType::GOVERNMENT->value,
            'stage' => 'مجمع كامل',
            'city' => 'الرياض',
            'branches' => [
                ['name' => 'متوسطة الرواد', 'ministry_code' => '441201'],
                ['name' => 'ثانوية الرواد', 'ministry_code' => '441202'],
            ],
        ])->assertCreated();

        $school = School::with('branches')->findOrFail($res->json('school.id'));

        $this->assertTrue($school->is_complex);
        $this->assertSame('441200', $school->ministry_code);
        $this->assertCount(2, $school->branches);
        $this->assertSame('متوسطة الرواد', $school->branches[0]->name);
        $this->assertSame('441201', $school->branches[0]->ministry_code);
    }

    public function test_principal_can_edit_school_manage_complex_branches_and_upload_branch_stamps(): void
    {
        Storage::fake('local');

        $school = School::create([
            'name' => 'مجمع النور',
            'ministry_code' => '550100',
            'is_complex' => false,
            'stage' => 'مجمع كامل',
            'city' => 'جدة',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // Update primary school name, ministry code, and enable complex flag
        $this->actingAs($principal)->putJson('/principal/settings/identity', [
            'name' => 'مجمع النور التعليمي',
            'city' => 'جدة',
            'is_complex' => true,
            'ministry_code' => '550101',
            'education_track' => EducationTrackType::PUBLIC->value,
            'sector' => SchoolSector::BOYS->value,
            'brand_color' => '#1B5E4B',
        ])->assertOk();

        $school->refresh();
        $this->assertSame('مجمع النور التعليمي', $school->name);
        $this->assertSame('550101', $school->ministry_code);
        $this->assertTrue($school->is_complex);

        // Add branch
        $branchRes = $this->actingAs($principal)->postJson('/principal/settings/branches', [
            'name' => 'ثانوية النور',
            'ministry_code' => '550102',
        ])->assertCreated();

        $branchId = $branchRes->json('branch.id');

        // Upload stamp for branch (1x1 valid PNG without requiring GD extension)
        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $fakeStamp = UploadedFile::fake()->createWithContent('branch-stamp.png', $pngBytes);
        $this->actingAs($principal)->postJson("/principal/settings/branches/{$branchId}/stamp", [
            'stamp' => $fakeStamp,
        ])
            ->assertOk()
            ->assertJsonPath('branch.has_stamp', true);

        // Verify stamp options include primary + branch with stamp
        $options = $school->fresh('branches')->getStampOptions();
        $this->assertCount(2, $options);
        $this->assertSame('primary', $options[0]['key']);
        $this->assertSame('مجمع النور التعليمي', $options[0]['name']);
        $this->assertSame("branch-{$branchId}", $options[1]['key']);
        $this->assertSame('ثانوية النور', $options[1]['name']);
        $this->assertTrue($options[1]['has_stamp']);
        $this->assertNotNull($options[1]['stamp_data_uri']);

        // Delete branch stamp & branch
        $this->actingAs($principal)->deleteJson("/principal/settings/branches/{$branchId}/stamp")
            ->assertOk()
            ->assertJsonPath('branch.has_stamp', false);

        $this->actingAs($principal)->deleteJson("/principal/settings/branches/{$branchId}")
            ->assertOk();

        $this->assertCount(0, $school->fresh('branches')->branches);
    }
}
