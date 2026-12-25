<?php

namespace Tests\Feature\Principal;

use App\Enums\TrainingDeliveryMode;
use App\Enums\TrainingWorkshopStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolTrainingWorkshop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrainingHallTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة التدريب'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_crud_workshops_attendees_and_issue_certificates(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/training-hall')->assertOk();

        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/training-hall', [
                'title' => 'ورشة توظيف الذكاء الاصطناعي في التعليم',
                'trainer_name' => 'د. فهد الشهري',
                'delivery_mode' => TrainingDeliveryMode::ONLINE->value,
                'workshop_date' => '2026-12-12',
                'hours' => 4,
                'status' => TrainingWorkshopStatus::UPCOMING->value,
            ])
            ->assertCreated();

        $workshopId = $storeRes->json('workshop.id');

        $attRes = $this->actingAs($principal)
            ->postJson("/principal/training-hall/{$workshopId}/attendees", [
                'attendee_name' => 'أ. خالد العتيبي',
                'attended' => true,
            ])
            ->assertCreated();

        $attendeeId = $attRes->json('attendee.id');
        $certCode = $attRes->json('attendee.certificate_code');
        $this->assertStringStartsWith("CERT-{$school->id}-", $certCode);

        $this->actingAs($principal)
            ->postJson("/principal/training-hall/attendees/{$attendeeId}/toggle")
            ->assertOk()
            ->assertJsonPath('attendee.attended', false);

        $this->actingAs($principal)->deleteJson("/principal/training-hall/attendees/{$attendeeId}")->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/training-hall/{$workshopId}")->assertOk();
    }

    public function test_principal_cannot_modify_other_school_workshop(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $workshop = SchoolTrainingWorkshop::create([
            'school_id' => $schoolA->id,
            'title' => 'ورشة أ',
            'trainer_name' => 'مدرب',
            'delivery_mode' => TrainingDeliveryMode::IN_PERSON,
            'workshop_date' => '2026-12-12',
            'hours' => 2,
            'status' => TrainingWorkshopStatus::UPCOMING,
        ]);

        $this->actingAs($principalB)->deleteJson("/principal/training-hall/{$workshop->id}")->assertForbidden();
        $this->actingAs($principalB)->postJson("/principal/training-hall/{$workshop->id}/attendees", ['attendee_name' => 'متسلل'])->assertForbidden();
        $this->actingAs($principalB)->postJson("/principal/training-hall/{$workshop->id}/auto-attend", ['attendee_name' => 'متسلل'])->assertForbidden();
    }

    public function test_auto_attendance_marks_existing_and_creates_new_attendees_with_certificate(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();
        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'name' => 'أ. سارة الدوسري',
        ]);

        $workshop = SchoolTrainingWorkshop::create([
            'school_id' => $school->id,
            'title' => 'ورشة عن بعد',
            'trainer_name' => 'د. فهد',
            'delivery_mode' => TrainingDeliveryMode::ONLINE,
            'workshop_date' => '2026-12-12',
            'hours' => 3,
            'status' => TrainingWorkshopStatus::ONGOING,
        ]);

        // First join creates attendee, links to school user, and issues certificate
        $first = $this->actingAs($principal)
            ->postJson("/principal/training-hall/{$workshop->id}/auto-attend", [
                'attendee_name' => 'أ. سارة الدوسري',
            ])
            ->assertCreated()
            ->assertJsonPath('recorded', true);

        $this->assertStringStartsWith("CERT-{$school->id}-", $first->json('attendee.certificate_code'));

        // Second join is deduplicated
        $this->actingAs($principal)
            ->postJson("/principal/training-hall/{$workshop->id}/auto-attend", [
                'attendee_name' => 'أ. سارة الدوسري',
                'user_id' => $teacher->id,
            ])
            ->assertOk()
            ->assertJsonPath('recorded', false)
            ->assertJsonPath('already_attended', true);

        $this->assertEquals(1, $workshop->attendees()->count());
        $this->assertEquals($teacher->id, $workshop->attendees()->first()->user_id);
    }
}
