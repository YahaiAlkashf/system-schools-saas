<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\IhsanCampaign;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class IhsanPlatformTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithStudent(string $schoolName = 'مدرسة الإحسان'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'ابتدائي',
            'city' => 'جازان',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'أحمد محمد السهلي',
            'academic_year' => '1448هـ',
            'classroom' => 'السادس أ',
            'parent_phone' => '0551234567',
        ]);

        return [$school, $principal, $student];
    }

    public function test_principal_can_manage_ihsan_campaigns_donations_export_and_public_board(): void
    {
        [, $principal, $student] = $this->createPrincipalWithStudent();

        // Visiting index auto-creates a default campaign
        $this->actingAs($principal)
            ->get('/principal/ihsan')
            ->assertStatus(200);

        $this->assertDatabaseCount('ihsan_campaigns', 1);

        // Create a new custom campaign
        $campRes = $this->actingAs($principal)->postJson('/principal/ihsan/campaigns', [
            'title' => 'حملة كسوة الشتاء',
            'description' => 'تكافل اجتماعي للطلاب',
            'target_amount' => 2000,
            'status' => 'active',
        ]);

        $campRes->assertStatus(201)
            ->assertJsonPath('campaign.title', 'حملة كسوة الشتاء');

        $campaignId = $campRes->json('campaign.id');
        $publicToken = $campRes->json('campaign.public_token');

        // Record a public student donation
        $don1 = $this->actingAs($principal)->postJson('/principal/ihsan/donations', [
            'campaign_id' => $campaignId,
            'student_id' => $student->id,
            'amount' => 50,
            'payment_method' => 'cash',
            'is_anonymous' => false,
        ]);

        $don1->assertStatus(201)
            ->assertJsonPath('receipt.donor_name', 'أحمد محمد السهلي')
            ->assertJsonPath('board.stats.total_collected', 50);

        // Record an anonymous donation
        $don2 = $this->actingAs($principal)->postJson('/principal/ihsan/donations', [
            'campaign_id' => $campaignId,
            'donor_name' => 'سعد المتبرع السري',
            'classroom' => 'ولي أمر',
            'amount' => 150,
            'payment_method' => 'transfer',
            'is_anonymous' => true,
        ]);

        $don2->assertStatus(201)
            ->assertJsonPath('board.stats.total_collected', 200)
            ->assertJsonPath('board.stats.receipts_count', 2);

        // Export CSV ledger
        $this->actingAs($principal)
            ->get("/principal/ihsan/campaigns/{$campaignId}/export")
            ->assertStatus(200);

        // Public transparency board works unauthenticated & masks anonymous donor as فاعل خير
        $this->app['auth']->logout();
        $publicRes = $this->get("/ihsan/{$publicToken}");
        $publicRes->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/IhsanBoard')
                ->where('campaign.title', 'حملة كسوة الشتاء')
                ->where('board.stats.total_collected', 200)
                ->where('board.donations.0.parent_phone', '')
                ->where('board.donations.1.donor_name', 'فاعل خير')
            );
        $publicRes->assertDontSee('0551234567');
    }

    public function test_ihsan_platform_enforces_strict_school_isolation(): void
    {
        [$schoolA, $principalA, $studentA] = $this->createPrincipalWithStudent('مدرسة أ');
        [, $principalB] = $this->createPrincipalWithStudent('مدرسة ب');

        $campaignA = IhsanCampaign::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'title' => 'حملة المدرسة أ',
            'target_amount' => 1000,
        ]);

        // Principal B cannot update, delete, or export School A's campaign
        $this->actingAs($principalB)
            ->putJson("/principal/ihsan/campaigns/{$campaignA->id}", [
                'title' => 'اختراق',
                'target_amount' => 500,
            ])
            ->assertStatus(403);

        $this->actingAs($principalB)
            ->deleteJson("/principal/ihsan/campaigns/{$campaignA->id}")
            ->assertStatus(403);

        $this->actingAs($principalB)
            ->get("/principal/ihsan/campaigns/{$campaignA->id}/export")
            ->assertStatus(403);

        // Principal B cannot record donation against School A's campaign or student
        $this->actingAs($principalB)
            ->postJson('/principal/ihsan/donations', [
                'campaign_id' => $campaignA->id,
                'student_id' => $studentA->id,
                'amount' => 20,
                'payment_method' => 'cash',
            ])
            ->assertStatus(422);
    }
}
