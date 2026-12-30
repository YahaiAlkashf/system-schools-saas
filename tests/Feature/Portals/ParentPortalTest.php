<?php

namespace Tests\Feature\Portals;

use App\Enums\UserRole;
use App\Models\ParentStudentLink;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParentPortalTest extends TestCase
{
    use RefreshDatabase;

    public function test_parent_redirects_from_dashboard_and_can_submit_leave_and_message(): void
    {
        $school = School::create([
            'name' => 'ابتدائية مِدراك الأهلية',
            'ministry_code' => '448811',
            'is_active' => true,
        ]);

        $parent = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PARENT,
            'name' => 'ولي الأمر محمد',
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'أحمد محمد',
            'national_id' => '1122334455',
            'parent_phone' => '0501234567',
            'academic_year' => '1447-1448',
            'grade' => 'الخامس',
            'classroom' => '5/أ',
        ]);

        ParentStudentLink::create([
            'school_id' => $school->id,
            'parent_user_id' => $parent->id,
            'student_id' => $student->id,
            'relationship' => 'الأب',
        ]);

        $this->actingAs($parent)
            ->get('/dashboard')
            ->assertRedirect(route('parent.dashboard'));

        $this->actingAs($parent)
            ->get('/parent')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Parent/Dashboard')
                ->has('children', 1)
            );

        $this->actingAs($parent)
            ->postJson('/parent/leave-requests', [
                'student_id' => $student->id,
                'leave_date' => now()->toDateString(),
                'pickup_time' => '11:30',
                'reason' => 'موعد طبي طارئ',
            ])
            ->assertCreated()
            ->assertJsonPath('leave_request.student_id', $student->id);

        $this->actingAs($parent)
            ->postJson('/parent/messages', [
                'student_id' => $student->id,
                'subject' => 'متابعة مستوى الطالب',
                'body' => 'أرجو إفادتي بمستوى ابني في مادة الرياضيات.',
            ])
            ->assertCreated()
            ->assertJsonPath('item.subject', 'متابعة مستوى الطالب');

        // Ensure Principal cannot enter Parent portal
        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get('/parent')
            ->assertForbidden();
    }
}
