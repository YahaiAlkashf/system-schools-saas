<?php

namespace Tests\Feature\Principal;

use App\Enums\RadioBroadcastStatus;
use App\Enums\RadioThemeCategory;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolRadioBroadcast;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolRadioTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الإذاعة'): array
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

    public function test_principal_can_view_radio_page(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->get('/principal/radio')
            ->assertOk();
    }

    public function test_principal_can_crud_radio_broadcasts_with_student_segments(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/radio', [
                'academic_year' => '1447-1448',
                'title' => 'الانضباط المدرسي طريق التفوق',
                'theme_category' => RadioThemeCategory::ACADEMIC_EXCELLENCE->value,
                'broadcast_date' => '2026-12-09',
                'supervisor_name' => 'أ. عبدالله السبيعي',
                'classroom_name' => 'ثالث ثانوي - أ',
                'status' => RadioBroadcastStatus::SCHEDULED->value,
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'بسم الله الرحمن الرحيم...', 'student_name' => 'محمد العتيبي', 'duration_min' => 2],
                    ['title' => 'القرآن الكريم', 'content' => 'سورة العصر', 'student_name' => 'سلمان الدوسري', 'duration_min' => 2],
                ],
            ])
            ->assertCreated();

        $broadcastId = $storeRes->json('broadcast.id');

        $listRes = $this->actingAs($principal)
            ->getJson('/principal/radio/records')
            ->assertOk();

        $this->assertEquals(1, $listRes->json('stats.total_broadcasts'));
        $this->assertEquals(2, $listRes->json('stats.total_segments'));

        $this->actingAs($principal)
            ->putJson("/principal/radio/{$broadcastId}", [
                'status' => RadioBroadcastStatus::PRESENTED->value,
            ])
            ->assertOk()
            ->assertJsonPath('broadcast.status', RadioBroadcastStatus::PRESENTED->value);

        $this->actingAs($principal)
            ->deleteJson("/principal/radio/{$broadcastId}")
            ->assertOk();
    }

    public function test_principal_cannot_update_or_delete_other_school_broadcast(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('المدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('المدرسة ب');

        $broadcast = SchoolRadioBroadcast::create([
            'school_id' => $schoolA->id,
            'academic_year' => '1447-1448',
            'title' => 'إذاعة مدرسة أ',
            'theme_category' => RadioThemeCategory::ISLAMIC_VALUES,
            'status' => RadioBroadcastStatus::SCHEDULED,
            'segments' => [['title' => 'المقدمة', 'content' => 'نص تجريبي']],
        ]);

        $this->actingAs($principalB)
            ->putJson("/principal/radio/{$broadcast->id}", ['status' => RadioBroadcastStatus::ARCHIVED->value])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/radio/{$broadcast->id}")
            ->assertForbidden();
    }

    public function test_principal_can_generate_radio_broadcast_with_ai_and_save_description(): void
    {
        [, $principal] = $this->createPrincipalWithSchool('مدرسة الإذاعة الذكية');

        $genRes = $this->actingAs($principal)
            ->postJson('/principal/radio/ai-generate', [
                'title' => 'بر الوالدين',
                'theme_category' => RadioThemeCategory::ISLAMIC_VALUES->value,
                'description' => 'إذاعة صباحية تركز على قيمة بر الوالدين وأثرها في حياة الطالب.',
            ])
            ->assertOk();

        $this->assertNotEmpty($genRes->json('generated.segments'));
        $this->assertNotEmpty($genRes->json('generated.description'));

        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/radio', [
                'title' => $genRes->json('generated.title'),
                'description' => $genRes->json('generated.description'),
                'theme_category' => RadioThemeCategory::ISLAMIC_VALUES->value,
                'status' => RadioBroadcastStatus::SCHEDULED->value,
                'segments' => $genRes->json('generated.segments'),
            ])
            ->assertCreated();

        $broadcast = SchoolRadioBroadcast::findOrFail($storeRes->json('broadcast.id'));
        $this->assertSame($genRes->json('generated.description'), $broadcast->description);
    }
}
