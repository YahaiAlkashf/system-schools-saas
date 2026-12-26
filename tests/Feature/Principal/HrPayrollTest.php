<?php

namespace Tests\Feature\Principal;

use App\Enums\EducationType;
use App\Enums\StaffLeaveStatus;
use App\Enums\StaffLeaveType;
use App\Enums\TeacherRank;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolStaffLeave;
use App\Models\SchoolStaffPayroll;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HrPayrollTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الموارد', EducationType $educationType = EducationType::PRIVATE): array
    {
        $school = School::create([
            'name' => $name,
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'education_type' => $educationType,
            'is_active' => true,
        ]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_manage_payroll_leaves_and_export_csv(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/hr-payroll')->assertOk();

        // 1. Add payroll entry: 8000 basic + 700 transport - 720 gosi - 100 absence = 7880 net
        $payRes = $this->actingAs($principal)
            ->postJson('/principal/hr-payroll/payrolls', [
                'employee_name' => 'أ. سلمان الحربي',
                'rank' => TeacherRank::PRACTITIONER->value,
                'step_level' => 2,
                'basic_salary' => 8000,
                'transport_allowance' => 700,
                'gosi_deduction' => 720,
                'absence_deduction' => 100,
                'payroll_month' => '2026-12',
            ])
            ->assertCreated();

        $payrollId = $payRes->json('payroll.id');
        $this->assertEquals(7880.0, (float) $payRes->json('payroll.net_salary'));

        // 2. Add & approve leave
        $leaveRes = $this->actingAs($principal)
            ->postJson('/principal/hr-payroll/leaves', [
                'employee_name' => 'أ. سلمان الحربي',
                'leave_type' => StaffLeaveType::EMERGENCY->value,
                'start_date' => '2026-12-05',
                'end_date' => '2026-12-06',
                'status' => StaffLeaveStatus::PENDING->value,
            ])
            ->assertCreated();

        $leaveId = $leaveRes->json('leave.id');

        $this->actingAs($principal)
            ->putJson("/principal/hr-payroll/leaves/{$leaveId}", ['status' => StaffLeaveStatus::APPROVED->value])
            ->assertOk()
            ->assertJsonPath('leave.status', StaffLeaveStatus::APPROVED->value);

        // 3. Verify summary & CSV export
        $dataRes = $this->actingAs($principal)
            ->getJson('/principal/hr-payroll/data?payroll_month=2026-12')
            ->assertOk();

        $this->assertEquals(1, $dataRes->json('summary.employees_count'));
        $this->assertEquals(7880.0, (float) $dataRes->json('summary.total_net'));

        $this->actingAs($principal)->get('/principal/hr-payroll/export?payroll_month=2026-12')->assertOk();

        // 4. Delete
        $this->actingAs($principal)->deleteJson("/principal/hr-payroll/payrolls/{$payrollId}")->assertOk();
        $this->actingAs($principal)->deleteJson("/principal/hr-payroll/leaves/{$leaveId}")->assertOk();
    }

    public function test_principal_cannot_modify_other_school_payroll_or_leave(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $payroll = SchoolStaffPayroll::create([
            'school_id' => $schoolA->id,
            'employee_name' => 'معلم أ',
            'rank' => TeacherRank::TEACHER,
            'step_level' => 1,
            'basic_salary' => 6500,
            'net_salary' => 6500,
            'payroll_month' => '2026-12',
        ]);

        $leave = SchoolStaffLeave::create([
            'school_id' => $schoolA->id,
            'employee_name' => 'معلم أ',
            'leave_type' => StaffLeaveType::SICK,
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-02',
            'days_count' => 2,
            'status' => StaffLeaveStatus::PENDING,
        ]);

        $this->actingAs($principalB)->deleteJson("/principal/hr-payroll/payrolls/{$payroll->id}")->assertForbidden();
        $this->actingAs($principalB)->putJson("/principal/hr-payroll/leaves/{$leave->id}", ['status' => StaffLeaveStatus::APPROVED->value])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/hr-payroll/leaves/{$leave->id}")->assertForbidden();
    }

    public function test_government_school_cannot_access_hr_payroll_page(): void
    {
        [, $govPrincipal] = $this->createPrincipalWithSchool('مدرسة حكومية', EducationType::GOVERNMENT);

        $this->actingAs($govPrincipal)->get('/principal/hr-payroll')->assertForbidden();
        $this->actingAs($govPrincipal)->getJson('/principal/hr-payroll/data')->assertForbidden();
    }
}
