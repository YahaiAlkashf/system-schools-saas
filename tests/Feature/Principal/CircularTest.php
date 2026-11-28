<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\Circular;
use App\Models\CircularAttachment;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CircularTest extends TestCase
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

    public function test_principal_can_create_circular_with_text_only_files_only_or_both(): void
    {
        Storage::fake('local');
        [, $principal] = $this->createPrincipalWithSchool();

        // 1. Text only (no files)
        $textOnly = $this->actingAs($principal)->postJson('/principal/planning-governance/circulars-regulations', [
            'title' => 'تعميم بنص فقط',
            'reference_number' => '48/01',
            'category' => 'تعميم إداري',
            'target_audience' => 'جميع منسوبي المدرسة',
            'issue_date' => '1448/01/05',
            'content' => 'نص التعميم الإداري فقط.',
        ]);

        $textOnly->assertStatus(201)
            ->assertJsonPath('item.content', 'نص التعميم الإداري فقط.')
            ->assertJsonCount(0, 'item.attachments');

        // 2. Files only (null content)
        $pdf = UploadedFile::fake()->create('regulation.pdf', 120, 'application/pdf');
        $filesOnly = $this->actingAs($principal)->post('/principal/planning-governance/circulars-regulations', [
            'title' => 'لائحة بملف فقط',
            'category' => 'لائحة تنظيمية',
            'content' => null,
            'files' => [$pdf],
        ], ['Accept' => 'application/json']);

        $filesOnly->assertStatus(201)
            ->assertJsonPath('item.content', '')
            ->assertJsonCount(1, 'item.attachments');

        $attachmentId = $filesOnly->json('item.attachments.0.id');
        $circularId = $filesOnly->json('item.id');

        // Download attachment works for same school
        $this->actingAs($principal)
            ->get("/principal/planning-governance/circulars-regulations/attachments/{$attachmentId}/download")
            ->assertOk();

        // 3. Update: remove old attachment, add text & new file
        $doc = UploadedFile::fake()->create('notes.docx', 80, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        $updateRes = $this->actingAs($principal)->post("/principal/planning-governance/circulars-regulations/{$circularId}", [
            '_method' => 'PUT',
            'title' => 'لائحة محدّثة',
            'category' => 'لائحة تنظيمية',
            'content' => 'إضافة نص توضيحي مع ملف جديد.',
            'removed_attachment_ids' => [$attachmentId],
            'files' => [$doc],
        ], ['Accept' => 'application/json']);

        $updateRes->assertOk()
            ->assertJsonPath('item.title', 'لائحة محدّثة')
            ->assertJsonCount(1, 'item.attachments')
            ->assertJsonPath('item.attachments.0.name', 'notes.docx');

        $this->assertDatabaseMissing('circular_attachments', ['id' => $attachmentId]);

        // 4. Filter & Delete
        $this->actingAs($principal)
            ->getJson('/principal/planning-governance/circulars-regulations?category=' . urlencode('لائحة تنظيمية'))
            ->assertOk()
            ->assertJsonCount(1, 'items');

        $this->actingAs($principal)
            ->deleteJson("/principal/planning-governance/circulars-regulations/{$circularId}")
            ->assertOk();

        $this->assertSoftDeleted('circulars', ['id' => $circularId]);
    }

    public function test_principal_cannot_access_or_download_other_school_circulars(): void
    {
        Storage::fake('local');
        [$schoolA, $principalA] = $this->createPrincipalWithSchool('مدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('مدرسة ب');

        $circularA = Circular::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'title' => 'تعميم سري لمدرسة أ',
            'category' => 'تعميم إداري',
        ]);

        $path = UploadedFile::fake()->create('secret.pdf', 50, 'application/pdf')->store("circulars/school_{$schoolA->id}", 'local');
        $attA = CircularAttachment::create([
            'circular_id' => $circularA->id,
            'school_id' => $schoolA->id,
            'original_name' => 'secret.pdf',
            'file_path' => $path,
            'mime_type' => 'application/pdf',
            'file_size' => 50000,
        ]);

        $this->actingAs($principalB)
            ->getJson('/principal/planning-governance/circulars-regulations')
            ->assertOk()
            ->assertJsonCount(0, 'items');

        $this->actingAs($principalB)
            ->get("/principal/planning-governance/circulars-regulations/attachments/{$attA->id}/download")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->putJson("/principal/planning-governance/circulars-regulations/{$circularA->id}", [
                'title' => 'تعديل غير مصرح',
                'category' => 'تعميم إداري',
            ])
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/planning-governance/circulars-regulations/{$circularA->id}")
            ->assertForbidden();
    }
}
