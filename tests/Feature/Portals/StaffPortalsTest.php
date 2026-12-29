<?php

namespace Tests\Feature\Portals;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Enums\VisitorLogStatus;
use App\Models\School;
use App\Models\SchoolBagRecord;
use App\Models\SchoolVisitorLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffPortalsTest extends TestCase
{
    use RefreshDatabase;

    public function test_unified_staff_number_and_teacher_specialist_portal_workflow(): void
    {
        $school = School::create([
            'name' => 'مدرسة مِدراك للبوابات',
            'email' => 'portal-' . uniqid() . '@example.test',
            'ministry_code' => '1048',
            'is_active' => true,
        ]);

        $activityLeader = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'staff_type_code' => StaffTypeCode::A,
        ]);

        $labSpecialist = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'staff_type_code' => StaffTypeCode::L,
        ]);

        // Unified staff numbers generated automatically
        $this->assertStringStartsWith('MIDRAK-SCH-1048-A-', (string) $activityLeader->unified_staff_number);
        $this->assertStringStartsWith('MIDRAK-SCH-1048-L-', (string) $labSpecialist->unified_staff_number);

        // /dashboard redirects teacher to /teacher/dashboard
        $this->actingAs($activityLeader)
            ->get('/dashboard')
            ->assertRedirect(route('teacher.dashboard'));

        // Teacher portal pages load cleanly
        $this->actingAs($activityLeader)->get('/teacher/dashboard')->assertOk();
        $this->actingAs($activityLeader)->get('/teacher/timetable')->assertOk();
        $this->actingAs($activityLeader)->get('/teacher/specialist-bag')->assertOk();
        $this->actingAs($activityLeader)->get('/teacher/settings')->assertOk();

        // Activity Leader (A) creates a record -> automatically stored under Bag 06
        $resA = $this->actingAs($activityLeader)
            ->postJson('/teacher/specialist-bag/records', [
                'record_title' => 'خطة الأندية الطلابية للفصل الأول',
                'summary' => 'تفعيل 6 أندية طلابية وتوثيق ساعات التطوع.',
            ])
            ->assertCreated();

        $this->assertEquals('06', SchoolBagRecord::find((int) $resA->json('record.id'))->bag_id);

        // Lab Specialist (L) creates a record -> automatically stored under Bag 11
        $resL = $this->actingAs($labSpecialist)
            ->postJson('/teacher/specialist-bag/records', [
                'record_title' => 'تجهيز تجربة المعايرة الحمضية',
                'summary' => 'تجهيز الأدوات وفحص السلامة المخبرية.',
            ])
            ->assertCreated();

        $this->assertEquals('11', SchoolBagRecord::find((int) $resL->json('record.id'))->bag_id);

        // Teacher cannot access Guard portal
        $this->actingAs($activityLeader)
            ->get('/guard/dashboard')
            ->assertForbidden();
    }

    public function test_guard_portal_visitor_checkin_checkout_and_tenant_isolation(): void
    {
        $schoolA = School::create(['name' => 'مدرسة أ', 'email' => 'ga-' . uniqid() . '@example.test', 'is_active' => true]);
        $schoolB = School::create(['name' => 'مدرسة ب', 'email' => 'gb-' . uniqid() . '@example.test', 'is_active' => true]);

        $guardA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::GUARD]);
        $guardB = User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::GUARD]);

        $this->assertEquals(StaffTypeCode::G, $guardA->staff_type_code);

        // /dashboard redirects guard to /guard/dashboard
        $this->actingAs($guardA)
            ->get('/dashboard')
            ->assertRedirect(route('guard.dashboard'));

        $this->actingAs($guardA)->get('/guard/dashboard')->assertOk();

        // Guard cannot access Teacher portal
        $this->actingAs($guardA)->get('/teacher/dashboard')->assertForbidden();

        // Check in visitor
        $res = $this->actingAs($guardA)
            ->postJson('/guard/visitors', [
                'visitor_name' => 'سعد بن محمد الشهري',
                'visitor_type' => 'ولي أمر',
                'purpose' => 'مقابلة الموجه الطلابي',
                'host_person' => 'الموجه الطلابي',
            ])
            ->assertCreated()
            ->assertJsonPath('visitor.status', VisitorLogStatus::CHECKED_IN->value);

        $visitorId = (int) $res->json('visitor.id');

        // School B guard cannot check out School A's visitor
        $this->actingAs($guardB)
            ->postJson("/guard/visitors/{$visitorId}/check-out")
            ->assertForbidden();

        // School A guard checks out visitor
        $this->actingAs($guardA)
            ->postJson("/guard/visitors/{$visitorId}/check-out")
            ->assertOk()
            ->assertJsonPath('visitor.status', VisitorLogStatus::CHECKED_OUT->value);

        $this->assertEquals(VisitorLogStatus::CHECKED_OUT, SchoolVisitorLog::find($visitorId)->status);
    }
}
