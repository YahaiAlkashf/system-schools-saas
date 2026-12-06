<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\SchoolFormKey;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PrintAndArchiveTest extends TestCase
{
    use RefreshDatabase;

    private const SIGNATURE = 'data:image/png;base64,iVBORw0KGgo=';

    private function makeSchool(): School
    {
        return School::create([
            'name' => 'مدرسة الطباعة',
            'stage' => 'الثانوية',
            'city' => 'جازان',
            'education_department_name' => 'إدارة تعليم جازان',
            'is_active' => true,
        ]);
    }

    private function makeVicePrincipal(School $school): User
    {
        $user = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::VICE_PRINCIPAL]);
        $user->forceFill(['signature_data' => self::SIGNATURE])->save();

        VicePrincipal::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'vp_track' => VpTrack::GENERAL,
            'job_number' => 'VP-P-'.$user->id,
        ]);

        return $user;
    }

    private function makeRecord(School $school, User $vp, string $status = 'issued', ?string $token = null): SchoolFormRecord
    {
        $record = SchoolFormRecord::create([
            'school_id' => $school->id,
            'created_by' => $vp->id,
            'department' => 'teaching_learning',
            'section' => 'performance-visits',
            'form_key' => SchoolFormKey::FORM_02_CLASSROOM_VISIT,
            'form_code' => '02',
            'title' => 'زيارة صفية',
            'status' => $status,
            'reference' => '1448/12/45',
            'header_meta' => ['schoolName' => 'مدرسة الطباعة', 'regionName' => 'إدارة تعليم جازان'],
            'payload' => [
                'fields' => ['teacher' => 'أ. سعد القحطاني', 'subject' => 'الرياضيات'],
                'textareas' => ['recommendations' => 'الاستمرار في المتابعة.'],
                'tables' => ['students' => [['name' => 'أحمد', 'grade' => 'ممتاز']]],
            ],
            'submitted_by' => $vp->id,
            'submitted_at' => now(),
            'vp_signature_data' => self::SIGNATURE,
            'vp_signed_at' => now(),
            'approved_at' => now(),
            'issued_at' => now(),
            'archived_at' => now(),
        ]);

        if ($token) {
            $record->forceFill(['verification_token' => $token])->save();
        }

        return $record;
    }

    public function test_print_page_renders_the_official_document_with_a_verification_code(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $record = $this->makeRecord($school, $vp);

        $this->assertNull($record->verification_token);

        $this->actingAs($vp)
            ->get("/vice-principal/documents/{$record->id}/print")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Shared/DocumentPrint')
                ->where('document.header.school_name', 'مدرسة الطباعة')
                ->where('document.header.region_name', 'إدارة تعليم جازان')
                ->where('document.reference', '1448/12/45')
                ->where('document.verification.code', fn ($code) => is_string($code) && strlen($code) === 8)
                ->where('document.verification.url', fn ($url) => is_string($url) && str_contains($url, '/verify/'))
                ->has('document.sections')
                ->has('document.signatures')
            );

        // The token is generated on first print so the QR keeps pointing at the same page.
        $token = $record->fresh()->verification_token;
        $this->assertNotNull($token);

        $this->actingAs($vp)->get("/vice-principal/documents/{$record->id}/print")->assertOk();
        $this->assertSame($token, $record->fresh()->verification_token);
    }

    public function test_drafts_cannot_be_printed(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $record = $this->makeRecord($school, $vp, 'draft');

        $this->actingAs($vp)->get("/vice-principal/documents/{$record->id}/print")->assertStatus(422);
    }

    public function test_other_schools_cannot_print_or_see_the_document(): void
    {
        $schoolA = $this->makeSchool();
        $schoolB = School::create(['name' => 'مدرسة أخرى', 'stage' => 'الثانوية', 'city' => 'جدة', 'is_active' => true]);
        $vpA = $this->makeVicePrincipal($schoolA);
        $vpB = $this->makeVicePrincipal($schoolB);
        $record = $this->makeRecord($schoolA, $vpA);

        $this->actingAs($vpB)->get("/vice-principal/documents/{$record->id}/print")->assertForbidden();
    }

    public function test_public_verification_page_shows_the_document_is_genuine_and_who_signed_it(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'name' => 'أ. مدير المدرسة',
            'role' => UserRole::PRINCIPAL,
        ]);

        $record = $this->makeRecord($school, $vp, 'issued', str_repeat('a', 40));
        $record->forceFill(['approver_id' => $principal->id])->save();

        $this->get('/verify/'.str_repeat('a', 40))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/VerifyDocument')
                ->where('document.is_genuine', true)
                ->where('document.title', 'زيارة صفية')
                ->where('document.school_name', 'مدرسة الطباعة')
                ->where('document.signatures.vice_principal_name', $vp->name)
                ->where('document.signatures.principal_name', 'أ. مدير المدرسة')
                ->where('document.is_archived', true)
                ->has('code')
            );

        $this->get('/verify/unknown-token')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Public/VerifyDocument')->where('document', null));
    }

    public function test_archive_lists_only_finished_documents_and_can_be_filtered(): void
    {
        $school = $this->makeSchool();
        $vp = $this->makeVicePrincipal($school);

        $this->makeRecord($school, $vp, 'issued');
        $this->makeRecord($school, $vp, 'draft');
        $this->makeRecord($school, $vp, 'referred_to_education_department');

        $this->actingAs($vp)
            ->get('/vice-principal/archive')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('VicePrincipal/Archive')
                ->has('records', 2)
                ->where('printBaseUrl', '/vice-principal/documents')
            );

        $this->actingAs($vp)
            ->getJson('/vice-principal/archive?status=referred_to_education_department')
            ->assertOk()
            ->assertJsonCount(1, 'records')
            ->assertJsonPath('records.0.status', 'referred_to_education_department');
    }
}
