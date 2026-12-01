<?php

namespace Tests\Feature\Principal;

use App\Enums\SchoolFormDepartment;
use App\Enums\UserRole;
use App\Models\CustomFormTemplate;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomFormTemplateTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'متوسط',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    private function sampleTemplatePayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'محضر تسليم أجهزة الحاسب',
            'subtitle' => 'خاص بمعمل الحاسب الآلي',
            'department' => SchoolFormDepartment::TEACHING_LEARNING->value,
            'section' => 'curriculum-resources',
            'is_confidential' => false,
            'show_seal' => true,
            'is_active' => true,
            'schema_json' => [
                'sections' => [
                    [
                        'id' => 'sec_info',
                        'type' => 'fields',
                        'title' => 'البيانات الأساسية',
                        'fields' => [
                            ['name' => 'lab_name', 'label' => 'اسم المعمل', 'type' => 'text'],
                        ],
                    ],
                    [
                        'id' => 'sec_members',
                        'type' => 'table',
                        'title' => 'المستلمون',
                        'enableMemberSignatures' => true,
                        'columns' => [
                            ['key' => 'name', 'label' => 'الاسم', 'type' => 'staff'],
                        ],
                    ],
                ],
                'signatures' => [
                    ['key' => 'principal', 'role' => 'مدير المدرسة', 'defaultToPrincipal' => true],
                ],
            ],
        ], $overrides);
    }

    public function test_principal_can_crud_custom_form_templates_and_filter_by_section(): void
    {
        [, $principal] = $this->createPrincipal();

        $this->actingAs($principal)
            ->get('/principal/custom-forms')
            ->assertStatus(200);

        $createRes = $this->actingAs($principal)
            ->postJson('/principal/custom-forms/templates', $this->sampleTemplatePayload());

        $createRes->assertStatus(201)
            ->assertJsonPath('template.title', 'محضر تسليم أجهزة الحاسب')
            ->assertJsonPath('template.isCustom', true);

        $templateId = $createRes->json('template.customTemplateId');

        // Filtered JSON lookup by department + section returns the template
        $this->actingAs($principal)
            ->getJson('/principal/custom-forms?department=teaching_learning&section=curriculum-resources&only_active=1')
            ->assertStatus(200)
            ->assertJsonCount(1, 'templates')
            ->assertJsonPath('templates.0.customTemplateId', $templateId);

        // Update template
        $this->actingAs($principal)
            ->putJson("/principal/custom-forms/templates/{$templateId}", $this->sampleTemplatePayload([
                'title' => 'محضر تسليم الأجهزة المحدّث',
            ]))
            ->assertStatus(200)
            ->assertJsonPath('template.title', 'محضر تسليم الأجهزة المحدّث');

        // Delete template
        $this->actingAs($principal)
            ->deleteJson("/principal/custom-forms/templates/{$templateId}")
            ->assertStatus(200);

        $this->assertSoftDeleted('custom_form_templates', ['id' => $templateId]);
    }

    public function test_principal_can_save_and_list_school_form_records_for_custom_template(): void
    {
        [$school, $principal] = $this->createPrincipal();

        $template = CustomFormTemplate::create([
            'school_id' => $school->id,
            'created_by' => $principal->id,
            'title' => 'استمارة متابعة خاصة',
            'department' => SchoolFormDepartment::STUDENT_AFFAIRS,
            'section' => 'activities',
            'schema_json' => $this->sampleTemplatePayload()['schema_json'],
        ]);

        $saveRes = $this->actingAs($principal)
            ->postJson('/principal/forms/records', [
                'custom_template_id' => $template->id,
                'title' => 'استمارة متابعة خاصة',
                'status' => 'issued',
                'subject_name' => 'نادي البرمجة',
                'payload' => ['fields' => ['lab_name' => 'معمل 1']],
            ]);

        $saveRes->assertStatus(201)
            ->assertJsonPath('record.custom_template_id', $template->id)
            ->assertJsonPath('record.is_custom', true)
            ->assertJsonPath('record.form_code', 'مخصص-' . $template->id);

        $this->actingAs($principal)
            ->getJson('/principal/forms/records?only_custom=1')
            ->assertStatus(200)
            ->assertJsonCount(1, 'records')
            ->assertJsonPath('records.0.custom_template_id', $template->id);
    }

    public function test_custom_form_templates_are_strictly_isolated_between_schools(): void
    {
        [$schoolA, $principalA] = $this->createPrincipal('مدرسة أ');
        [, $principalB] = $this->createPrincipal('مدرسة ب');

        $templateA = CustomFormTemplate::create([
            'school_id' => $schoolA->id,
            'created_by' => $principalA->id,
            'title' => 'مسودة المدرسة أ',
            'department' => SchoolFormDepartment::PLANNING_GOVERNANCE,
            'section' => 'meetings-quality',
            'schema_json' => $this->sampleTemplatePayload()['schema_json'],
        ]);

        // Principal B cannot update or delete School A's template
        $this->actingAs($principalB)
            ->putJson("/principal/custom-forms/templates/{$templateA->id}", $this->sampleTemplatePayload())
            ->assertStatus(403);

        $this->actingAs($principalB)
            ->deleteJson("/principal/custom-forms/templates/{$templateA->id}")
            ->assertStatus(403);

        // Principal B cannot create a form record referencing School A's custom template
        $this->actingAs($principalB)
            ->postJson('/principal/forms/records', [
                'custom_template_id' => $templateA->id,
                'status' => 'draft',
            ])
            ->assertStatus(422);
    }
}
