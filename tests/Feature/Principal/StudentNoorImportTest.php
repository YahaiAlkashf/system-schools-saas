<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentNoorImportTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(string $schoolName = 'مدرسة نور'): array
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

    public function test_principal_can_import_students_normalize_arabic_digits_and_handle_duplicates(): void
    {
        [$school, $principal] = $this->createPrincipal();

        // First import with Arabic numerals & 9-digit Saudi phone + empty row
        $res = $this->actingAs($principal)->postJson('/principal/staff/students/import', [
            'default_academic_year' => '1448-1449',
            'duplicate_mode' => 'update',
            'rows' => [
                [
                    'name' => '  أحمد   محمد السهلي  ',
                    'national_id' => '١١٢٣٤٥٦٧٨٩',
                    'grade' => 'السادس الابتدائي',
                    'classroom' => 'السادس أ',
                    'parent_phone' => '551234567',
                    'guardian_name' => 'محمد السهلي',
                    'birth_date' => '2014-05-12',
                ],
                [
                    'name' => 'خالد عبدالله العتيبي',
                    'national_id' => '1198765432',
                    'classroom' => 'الخامس ب',
                    'parent_phone' => '966501112233',
                ],
                [
                    'name' => '',
                    'classroom' => 'الرابع أ',
                ],
            ],
        ]);

        $res->assertStatus(200)
            ->assertJsonPath('summary.created', 2)
            ->assertJsonPath('summary.updated', 0)
            ->assertJsonPath('summary.skipped', 1);

        $ahmed = Student::where('school_id', $school->id)->where('national_id', '1123456789')->first();
        $this->assertNotNull($ahmed);
        $this->assertSame('أحمد محمد السهلي', $ahmed->name);
        $this->assertSame('0551234567', $ahmed->parent_phone);
        $this->assertSame('1448-1449', $ahmed->academic_year);

        $khalid = Student::where('school_id', $school->id)->where('national_id', '1198765432')->first();
        $this->assertNotNull($khalid);
        $this->assertSame('0501112233', $khalid->parent_phone);

        // Re-import same national_id with mode=update updates classroom without creating duplicate
        $resUpdate = $this->actingAs($principal)->postJson('/principal/staff/students/import', [
            'default_academic_year' => '1448-1449',
            'duplicate_mode' => 'update',
            'rows' => [
                [
                    'name' => 'أحمد محمد السهلي',
                    'national_id' => '1123456789',
                    'classroom' => 'السادس ب',
                ],
            ],
        ]);

        $resUpdate->assertStatus(200)
            ->assertJsonPath('summary.created', 0)
            ->assertJsonPath('summary.updated', 1);

        $ahmed->refresh();
        $this->assertSame('السادس ب', $ahmed->classroom);
        $this->assertSame('0551234567', $ahmed->parent_phone); // preserved!
        $this->assertSame(2, Student::where('school_id', $school->id)->count());

        // Re-import with mode=skip ignores existing student
        $resSkip = $this->actingAs($principal)->postJson('/principal/staff/students/import', [
            'default_academic_year' => '1448-1449',
            'duplicate_mode' => 'skip',
            'rows' => [
                [
                    'name' => 'أحمد محمد السهلي',
                    'national_id' => '1123456789',
                    'classroom' => 'السادس ج',
                ],
            ],
        ]);

        $resSkip->assertStatus(200)
            ->assertJsonPath('summary.skipped', 1);

        $ahmed->refresh();
        $this->assertSame('السادس ب', $ahmed->classroom);

        // Download template endpoint works
        $this->actingAs($principal)
            ->get('/principal/staff/students/import-template')
            ->assertStatus(200);
    }

    public function test_noor_import_is_isolated_per_school(): void
    {
        [$schoolA, $principalA] = $this->createPrincipal('مدرسة أ');
        [$schoolB, $principalB] = $this->createPrincipal('مدرسة ب');

        $this->actingAs($principalA)->postJson('/principal/staff/students/import', [
            'default_academic_year' => '1448-1449',
            'duplicate_mode' => 'update',
            'rows' => [
                ['name' => 'طالب أ', 'national_id' => '1111111111', 'classroom' => 'الأول أ'],
            ],
        ])->assertStatus(200);

        $this->actingAs($principalB)->postJson('/principal/staff/students/import', [
            'default_academic_year' => '1448-1449',
            'duplicate_mode' => 'update',
            'rows' => [
                ['name' => 'طالب ب', 'national_id' => '1111111111', 'classroom' => 'الثاني أ'],
            ],
        ])->assertStatus(200)
            ->assertJsonPath('summary.created', 1);

        $this->assertSame(1, Student::where('school_id', $schoolA->id)->count());
        $this->assertSame(1, Student::where('school_id', $schoolB->id)->count());
    }
}
