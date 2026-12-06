<?php

namespace Tests\Feature;

use App\Enums\SchoolFormKey;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\FormSignatureLink;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SignatureLinkTest extends TestCase
{
    use RefreshDatabase;

    private const SIGNATURE = 'data:image/png;base64,iVBORw0KGgo=';

    private function setUpSchool(): array
    {
        $school = School::create(['name' => 'مدرسة الروابط', 'stage' => 'الثانوية', 'city' => 'جازان', 'is_active' => true]);
        $vp = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::VICE_PRINCIPAL]);
        VicePrincipal::create([
            'user_id' => $vp->id,
            'school_id' => $school->id,
            'vp_track' => VpTrack::GENERAL,
            'job_number' => 'VP-L-'.$vp->id,
        ]);

        $record = SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vp->id,
            'department' => 'teaching_learning',
            'section' => 'performance-visits',
            'form_key' => SchoolFormKey::FORM_02_CLASSROOM_VISIT,
            'form_code' => '02',
            'title' => 'زيارة صفية',
            'status' => 'draft',
        ]);

        return [$school, $vp, $record];
    }

    public function test_vice_principal_creates_a_link_and_outsider_can_sign_it(): void
    {
        [, $vp, $record] = $this->setUpSchool();

        $response = $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/signature-links", [
                'signer_name' => 'أ. محمد الغامدي',
                'signer_role' => 'ولي أمر',
                'valid_days' => 3,
            ])
            ->assertCreated();

        $url = $response->json('url');
        $this->assertStringContainsString('/sign/', $url);

        $token = basename(parse_url($url, PHP_URL_PATH));

        // The stored link keeps only the hash, never the plain token.
        $link = FormSignatureLink::firstOrFail();
        $this->assertSame(hash('sha256', $token), $link->token_hash);
        $this->assertStringNotContainsString($token, json_encode($link->getAttributes()));

        // The public page shows the document title, the school and the signer, without a login.
        $this->get("/sign/{$token}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/ExternalSign')
                ->where('link.signer_name', 'أ. محمد الغامدي')
                ->where('link.document_title', 'زيارة صفية')
                ->where('link.school_name', 'مدرسة الروابط')
                ->where('link.is_usable', true)
            );

        $this->postJson("/sign/{$token}", ['signature_data' => self::SIGNATURE])
            ->assertOk()
            ->assertJsonPath('message', 'تم حفظ توقيعك بنجاح. شكراً لك.');

        $this->assertNotNull($link->fresh()->signed_at);

        // A used link cannot be used again.
        $this->postJson("/sign/{$token}", ['signature_data' => self::SIGNATURE])->assertStatus(422);

        $this->assertDatabaseHas('school_form_record_histories', [
            'school_form_record_id' => $record->id,
            'action' => 'signature_link_signed',
        ]);
    }

    public function test_revoked_and_expired_links_are_refused(): void
    {
        [, $vp, $record] = $this->setUpSchool();

        $token = basename(parse_url(
            $this->actingAs($vp)
                ->postJson("/vice-principal/approvals/{$record->id}/signature-links", ['signer_name' => 'أ. سعد'])
                ->json('url'),
            PHP_URL_PATH
        ));

        $link = FormSignatureLink::firstOrFail();

        $this->actingAs($vp)
            ->deleteJson("/vice-principal/approvals/signature-links/{$link->id}")
            ->assertOk();

        $this->postJson("/sign/{$token}", ['signature_data' => self::SIGNATURE])->assertStatus(422);

        // Expired links are refused too.
        $link->forceFill(['revoked_at' => null, 'expires_at' => now()->subDay()])->save();
        $this->postJson("/sign/{$token}", ['signature_data' => self::SIGNATURE])->assertStatus(422);
    }

    public function test_unknown_token_shows_an_invalid_link_page(): void
    {
        $this->get('/sign/this-token-does-not-exist')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/ExternalSign')
                ->where('link', null)
            );

        $this->postJson('/sign/this-token-does-not-exist', ['signature_data' => self::SIGNATURE])->assertNotFound();
    }

    public function test_a_finished_record_cannot_get_a_new_signature_link(): void
    {
        [, $vp, $record] = $this->setUpSchool();
        $record->update(['status' => 'issued']);

        $this->actingAs($vp)
            ->postJson("/vice-principal/approvals/{$record->id}/signature-links", ['signer_name' => 'أ. سعد'])
            ->assertStatus(422);
    }
}
