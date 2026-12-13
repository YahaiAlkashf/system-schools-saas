<?php

namespace Tests\Feature\Principal;

use App\Enums\EducationTrackType;
use App\Enums\SchoolSector;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolIdentitySettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_can_update_school_education_track_sector_and_brand_identity(): void
    {
        $school = School::create([
            'name' => 'مدرسة الهوية',
            'stage' => 'الابتدائية',
            'city' => 'جدة',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->putJson('/principal/settings/identity', [
                'education_track' => EducationTrackType::INTERNATIONAL->value,
                'sector' => SchoolSector::GIRLS->value,
                'brand_color' => '#7C3AED',
                'ministry_code' => '441205',
            ])
            ->assertOk()
            ->assertJsonPath('school.education_track', EducationTrackType::INTERNATIONAL->value)
            ->assertJsonPath('school.sector', SchoolSector::GIRLS->value)
            ->assertJsonPath('school.brand_color', '#7C3AED')
            ->assertJsonPath('school.ministry_code', '441205');

        $this->assertDatabaseHas('schools', [
            'id' => $school->id,
            'education_track' => EducationTrackType::INTERNATIONAL->value,
            'sector' => SchoolSector::GIRLS->value,
            'brand_color' => '#7C3AED',
            'ministry_code' => '441205',
        ]);
    }
}
