<?php

namespace App\Http\Controllers\Principal;

use App\Enums\EducationType;
use App\Enums\StaffLeaveStatus;
use App\Enums\StaffLeaveType;
use App\Enums\TeacherRank;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreStaffLeaveRequest;
use App\Http\Requests\Principal\StoreStaffPayrollRequest;
use App\Http\Requests\Principal\UpdateStaffLeaveRequest;
use App\Models\SchoolStaffLeave;
use App\Models\SchoolStaffPayroll;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HrPayrollController extends Controller
{
    private function abortIfGovernmentSchool(Request $request): void
    {
        $school = $request->user()?->school;
        $eduType = $school?->education_type instanceof EducationType
            ? $school->education_type->value
            : (string) ($school?->education_type ?? EducationType::GOVERNMENT->value);

        if ($eduType === EducationType::GOVERNMENT->value) {
            abort(403, 'صفحة الموارد البشرية والمسيرات غير متاحة للمدارس الحكومية.');
        }
    }

    public function index(Request $request): Response
    {
        $this->abortIfGovernmentSchool($request);

        $schoolId = $request->user()->school_id;
        $staff = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'role']);

        return Inertia::render('Principal/HrPayroll', [
            'schoolName' => $request->user()->school?->name ?? '',
            'staff' => $staff,
            'ranks' => collect(TeacherRank::cases())->map(fn (TeacherRank $r) => [
                'value' => $r->value,
                'label' => $r->label(),
                'base_salary' => $r->baseSalary(),
                'annual_increment' => $r->annualIncrement(),
                'transport_allowance' => $r->transportAllowance(),
            ])->values(),
            'leaveTypes' => collect(StaffLeaveType::cases())->map(fn (StaffLeaveType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'leaveStatuses' => collect(StaffLeaveStatus::cases())->map(fn (StaffLeaveStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        $schoolId = $request->user()->school_id;
        $month = trim((string) $request->input('payroll_month', now()->format('Y-m'))) ?: now()->format('Y-m');

        $payrolls = SchoolStaffPayroll::where('school_id', $schoolId)
            ->where('payroll_month', $month)
            ->latest('id')
            ->get();

        $totalGross = (float) $payrolls->sum(fn (SchoolStaffPayroll $p) => (float) $p->basic_salary + (float) $p->housing_allowance + (float) $p->transport_allowance + (float) $p->other_allowances);
        $totalDeductions = (float) $payrolls->sum(fn (SchoolStaffPayroll $p) => (float) $p->gosi_deduction + (float) $p->absence_deduction);
        $totalNet = (float) $payrolls->sum('net_salary');

        $leaves = SchoolStaffLeave::where('school_id', $schoolId)
            ->latest('start_date')
            ->latest('id')
            ->get();

        return response()->json([
            'payroll_month' => $month,
            'summary' => [
                'employees_count' => $payrolls->count(),
                'total_gross' => round($totalGross, 2),
                'total_deductions' => round($totalDeductions, 2),
                'total_net' => round($totalNet, 2),
                'pending_leaves' => $leaves->where('status', StaffLeaveStatus::PENDING)->count(),
            ],
            'payrolls' => $payrolls->map(fn (SchoolStaffPayroll $p) => [
                'id' => $p->id,
                'employee_name' => $p->employee_name,
                'national_id' => $p->national_id ?? '',
                'rank' => $p->rank->value,
                'rank_label' => $p->rank->label(),
                'step_level' => $p->step_level,
                'basic_salary' => (float) $p->basic_salary,
                'housing_allowance' => (float) $p->housing_allowance,
                'transport_allowance' => (float) $p->transport_allowance,
                'other_allowances' => (float) $p->other_allowances,
                'gosi_deduction' => (float) $p->gosi_deduction,
                'absence_deduction' => (float) $p->absence_deduction,
                'net_salary' => (float) $p->net_salary,
                'payroll_month' => $p->payroll_month,
                'notes' => $p->notes ?? '',
            ]),
            'leaves' => $leaves->map(fn (SchoolStaffLeave $l) => [
                'id' => $l->id,
                'employee_name' => $l->employee_name,
                'leave_type' => $l->leave_type->value,
                'leave_type_label' => $l->leave_type->label(),
                'start_date' => $l->start_date?->toDateString(),
                'end_date' => $l->end_date?->toDateString(),
                'days_count' => $l->days_count,
                'status' => $l->status->value,
                'status_label' => $l->status->label(),
                'deduction_amount' => (float) $l->deduction_amount,
                'notes' => $l->notes ?? '',
            ]),
        ]);
    }

    public function storePayroll(StoreStaffPayrollRequest $request): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        $user = $request->user();
        $v = $request->validated();

        $basic = (float) $v['basic_salary'];
        $housing = (float) ($v['housing_allowance'] ?? 0);
        $transport = (float) ($v['transport_allowance'] ?? 0);
        $other = (float) ($v['other_allowances'] ?? 0);
        $gosi = (float) ($v['gosi_deduction'] ?? round($basic * 0.09, 2));
        $absence = (float) ($v['absence_deduction'] ?? 0);
        $net = round(($basic + $housing + $transport + $other) - ($gosi + $absence), 2);

        $payroll = SchoolStaffPayroll::create([
            'school_id' => $user->school_id,
            'user_id' => $v['user_id'] ?? null,
            'employee_name' => trim($v['employee_name']),
            'national_id' => $v['national_id'] ?? null,
            'rank' => $v['rank'],
            'step_level' => (int) $v['step_level'],
            'basic_salary' => $basic,
            'housing_allowance' => $housing,
            'transport_allowance' => $transport,
            'other_allowances' => $other,
            'gosi_deduction' => $gosi,
            'absence_deduction' => $absence,
            'net_salary' => $net,
            'payroll_month' => $v['payroll_month'],
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تمت إضافة الموظف إلى مسير الرواتب بنجاح.',
            'payroll' => [
                'id' => $payroll->id,
                'net_salary' => (float) $payroll->net_salary,
            ],
        ], 201);
    }

    public function destroyPayroll(Request $request, SchoolStaffPayroll $payroll): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        if ($payroll->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا السجل.');
        }

        $payroll->delete();

        return response()->json(['message' => 'تم حذف السجل من مسير الرواتب.']);
    }

    public function storeLeave(StoreStaffLeaveRequest $request): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        $user = $request->user();
        $v = $request->validated();

        $days = $v['days_count'] ?? (Carbon::parse($v['start_date'])->diffInDays(Carbon::parse($v['end_date'])) + 1);

        $leave = SchoolStaffLeave::create([
            'school_id' => $user->school_id,
            'user_id' => $v['user_id'] ?? null,
            'employee_name' => trim($v['employee_name']),
            'leave_type' => $v['leave_type'],
            'start_date' => $v['start_date'],
            'end_date' => $v['end_date'],
            'days_count' => max(1, (int) $days),
            'status' => $v['status'],
            'deduction_amount' => $v['deduction_amount'] ?? 0,
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل طلب الإجازة بنجاح.',
            'leave' => ['id' => $leave->id],
        ], 201);
    }

    public function updateLeave(UpdateStaffLeaveRequest $request, SchoolStaffLeave $leave): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        $leave->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث حالة الإجازة بنجاح.',
            'leave' => ['id' => $leave->id, 'status' => $leave->fresh()->status->value],
        ]);
    }

    public function destroyLeave(Request $request, SchoolStaffLeave $leave): JsonResponse
    {
        $this->abortIfGovernmentSchool($request);

        if ($leave->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الإجازة.');
        }

        $leave->delete();

        return response()->json(['message' => 'تم حذف سجل الإجازة.']);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $this->abortIfGovernmentSchool($request);

        $month = trim((string) $request->input('payroll_month', now()->format('Y-m'))) ?: now()->format('Y-m');
        $rows = SchoolStaffPayroll::where('school_id', $request->user()->school_id)
            ->where('payroll_month', $month)
            ->latest('id')
            ->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'الموظف',
                'الهوية',
                'الرتبة (فارس)',
                'الدرجة',
                'الأساسي',
                'السكن',
                'النقل',
                'بدلات أخرى',
                'التقاعد/التأمينات',
                'حسم الغياب',
                'صافي الراتب',
                'الشهر',
            ]);

            foreach ($rows as $p) {
                fputcsv($out, [
                    $p->employee_name,
                    $p->national_id ?? '',
                    $p->rank->label(),
                    $p->step_level,
                    $p->basic_salary,
                    $p->housing_allowance,
                    $p->transport_allowance,
                    $p->other_allowances,
                    $p->gosi_deduction,
                    $p->absence_deduction,
                    $p->net_salary,
                    $p->payroll_month,
                ]);
            }

            fclose($out);
        }, "school-payroll-{$month}.csv", [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
