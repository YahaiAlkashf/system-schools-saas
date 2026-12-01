<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'ابتدائي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_principal_can_view_settings_page(): void
    {
        [, $principal] = $this->createPrincipal();

        $response = $this->actingAs($principal)->get('/principal/settings');

        $response->assertStatus(200);
    }

    public function test_non_principal_cannot_access_principal_settings(): void
    {
        [$school] = $this->createPrincipal();

        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
        ]);

        $this->actingAs($teacher)
            ->get('/principal/settings')
            ->assertStatus(403);
    }

    public function test_principal_can_upload_view_and_delete_official_stamp(): void
    {
        Storage::fake('local');
        [$school, $principal] = $this->createPrincipal();

        // 1x1 valid transparent PNG
        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $file = UploadedFile::fake()->createWithContent('stamp.png', $pngBytes);

        $uploadRes = $this->actingAs($principal)
            ->post('/principal/settings/stamp', ['stamp' => $file], ['Accept' => 'application/json']);

        $uploadRes->assertStatus(200)
            ->assertJsonPath('has_stamp', true);

        $school->refresh();
        $this->assertNotNull($school->official_stamp_path);
        Storage::disk('local')->assertExists($school->official_stamp_path);

        // Principal can view their own school's stamp
        $this->actingAs($principal)
            ->get('/principal/settings/stamp')
            ->assertStatus(200);

        // Another school's principal cannot see School A's stamp
        [, $otherPrincipal] = $this->createPrincipal('مدرسة أخرى');
        $this->actingAs($otherPrincipal)
            ->get('/principal/settings/stamp')
            ->assertStatus(404);

        // Delete stamp
        $savedPath = $school->official_stamp_path;
        $this->actingAs($principal)
            ->deleteJson('/principal/settings/stamp')
            ->assertStatus(200)
            ->assertJsonPath('has_stamp', false);

        $school->refresh();
        $this->assertNull($school->official_stamp_path);
        Storage::disk('local')->assertMissing($savedPath);
    }

    public function test_principal_can_save_and_delete_hand_drawn_signature(): void
    {
        [, $principal] = $this->createPrincipal();

        $validSig = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        $this->actingAs($principal)
            ->postJson('/principal/settings/signature', ['signature_data' => $validSig])
            ->assertStatus(200)
            ->assertJsonPath('signature_data', $validSig);

        $principal->refresh();
        $this->assertSame($validSig, $principal->signature_data);

        // Reject invalid signature payload
        $this->actingAs($principal)
            ->postJson('/principal/settings/signature', ['signature_data' => 'not-a-data-uri'])
            ->assertStatus(422);

        // Delete signature
        $this->actingAs($principal)
            ->deleteJson('/principal/settings/signature')
            ->assertStatus(200)
            ->assertJsonPath('signature_data', null);

        $principal->refresh();
        $this->assertNull($principal->signature_data);
    }
}
