<?php

namespace Tests\Feature\Principal;

use App\Enums\ResourceBookingStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolResource;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ResourceBookingTest extends TestCase
{
    use RefreshDatabase;

    private function createSchoolWithStaff(string $name = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $name,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $principal = User::factory()->create([
            'role' => UserRole::PRINCIPAL,
            'school_id' => $school->id,
        ]);

        $vp = User::factory()->create([
            'role' => UserRole::VICE_PRINCIPAL,
            'school_id' => $school->id,
        ]);

        VicePrincipal::create([
            'school_id' => $school->id,
            'user_id' => $vp->id,
            'vp_track' => 'educational',
            'is_active' => true,
        ]);

        $teacher = User::factory()->create([
            'role' => UserRole::TEACHER,
            'school_id' => $school->id,
        ]);

        Teacher::create([
            'school_id' => $school->id,
            'user_id' => $teacher->id,
            'subject' => 'الكيمياء',
        ]);

        return [$school, $principal, $vp, $teacher];
    }

    public function test_principal_and_vp_can_book_resources_prevent_conflicts_and_submit_execution_report(): void
    {
        [$school, $principal, $vp, $teacher] = $this->createSchoolWithStaff();

        // Visiting page auto-seeds default 6 school resources
        $this->actingAs($principal)
            ->get('/principal/labs-resources')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Principal/LabsResources'));

        $this->actingAs($vp)
            ->get('/vice-principal/labs-resources')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('VicePrincipal/LabsResources'));

        $resource = SchoolResource::create([
            'school_id' => $school->id,
            'type' => \App\Enums\LabResourceType::SCIENCE_LAB,
            'name' => 'مختبر العلوم',
            'capacity' => 24,
            'location' => 'الدور الأرضي',
            'is_active' => true,
        ]);

        // Book a slot
        $bookRes = $this->actingAs($principal)->postJson('/principal/labs-resources/bookings', [
            'school_resource_id' => $resource->id,
            'teacher_user_id' => $teacher->id,
            'booking_date' => '2026-12-13',
            'period_number' => 2,
            'subject' => 'الكيمياء',
            'lesson_topic' => 'تفاعلات الأحماض والقواعد',
        ]);

        $bookRes->assertCreated()
            ->assertJsonPath('booking.status', ResourceBookingStatus::APPROVED->value);

        $bookingId = $bookRes->json('booking.id');

        // Booking same resource + same date + same period is rejected (422)
        $this->actingAs($vp)->postJson('/vice-principal/labs-resources/bookings', [
            'school_resource_id' => $resource->id,
            'teacher_user_id' => $teacher->id,
            'booking_date' => '2026-12-13',
            'period_number' => 2,
            'subject' => 'الفيزياء',
        ])->assertStatus(422);

        // Mark booking completed with execution report
        $this->actingAs($vp)->putJson("/vice-principal/labs-resources/bookings/{$bookingId}", [
            'status' => ResourceBookingStatus::COMPLETED->value,
            'room_condition' => 'سليمة وجاهزة للاستخدام التالي',
            'rating' => 'ممتاز (100%)',
            'execution_report' => 'تم تنفيذ التجربة العملية بنجاح وبسلامة كاملة.',
        ])->assertOk()
            ->assertJsonPath('booking.status', ResourceBookingStatus::COMPLETED->value);

        // Analytics report reflects teacher activation
        $this->actingAs($principal)
            ->getJson('/principal/labs-resources/records?week_start=2026-12-13')
            ->assertOk()
            ->assertJsonPath('counts.completed', 1)
            ->assertJsonPath('analytics.top_teachers.0.teacher_id', $teacher->id)
            ->assertJsonPath('analytics.top_teachers.0.completed_reports', 1);

        // Delete booking
        $this->actingAs($principal)
            ->deleteJson("/principal/labs-resources/bookings/{$bookingId}")
            ->assertOk();
    }

    public function test_cross_school_booking_modification_is_forbidden(): void
    {
        [, $principalA] = $this->createSchoolWithStaff('مدرسة أ');
        [$schoolB, $principalB, , $teacherB] = $this->createSchoolWithStaff('مدرسة ب');

        SchoolResource::ensureDefaultsForSchool($schoolB->id);
        $resourceB = SchoolResource::where('school_id', $schoolB->id)->firstOrFail();

        $bookingB = $this->actingAs($principalB)->postJson('/principal/labs-resources/bookings', [
            'school_resource_id' => $resourceB->id,
            'teacher_user_id' => $teacherB->id,
            'booking_date' => '2026-12-14',
            'period_number' => 3,
            'subject' => 'العلوم',
        ])->assertCreated()->json('booking.id');

        $this->actingAs($principalA)
            ->putJson("/principal/labs-resources/bookings/{$bookingB}", [
                'status' => ResourceBookingStatus::REJECTED->value,
            ])
            ->assertForbidden();

        $this->actingAs($principalA)
            ->deleteJson("/principal/labs-resources/bookings/{$bookingB}")
            ->assertForbidden();
    }
}
