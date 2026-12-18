<?php

namespace App\Http\Controllers\Principal;

use App\Enums\DailyOpsStatus;
use App\Enums\SchoolFormStatus;
use App\Enums\WarningAlertStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreDailyOperationLogRequest;
use App\Models\SchoolDailyOperationLog;
use App\Models\SchoolEarlyWarning;
use App\Models\SchoolEtecIndicator;
use App\Models\SchoolFormRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DailyOperationsController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/DailyOperations', [
            'schoolName' => $request->user()->school?->name ?? '',
            'statuses' => collect(DailyOpsStatus::cases())->map(fn (DailyOpsStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;

        $logs = SchoolDailyOperationLog::where('school_id', $schoolId)
            ->latest('log_date')
            ->latest('id')
            ->limit(60)
            ->get();

        $totalPresent = (int) $logs->sum('present_count');
        $totalAbsent = (int) $logs->sum('absent_count');
        $totalLate = (int) $logs->sum('late_count');
        $attendanceDenom = $totalPresent + $totalAbsent;
        $attendanceRate = $attendanceDenom > 0 ? (int) round(($totalPresent / $attendanceDenom) * 100) : 96;

        $openWarnings = SchoolEarlyWarning::where('school_id', $schoolId)
            ->where('status', WarningAlertStatus::OPEN->value)
            ->count();

        $pendingApprovals = SchoolFormRecord::where('school_id', $schoolId)
            ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
            ->count();

        $etecAvg = (int) round((float) SchoolEtecIndicator::where('school_id', $schoolId)->avg('score_pct'));
        $etecScore = $etecAvg > 0 ? $etecAvg : 80;

        $escalations = $logs->where('escalated_to_principal', true)->count();

        // AI Governor Score (0..100)
        $governorScore = max(
            0,
            min(
                100,
                (int) round(($attendanceRate * 0.45) + ($etecScore * 0.35) + 20 - min(20, ($openWarnings * 2) + ($escalations * 3)))
            )
        );

        $recommendations = [];
        if ($attendanceRate < 92) {
            $recommendations[] = 'نسبة الحضور أقل من 92% — يُوصى بتفعيل إشعارات الغياب التلقائية عبر واتساب GOWA.';
        }
        if ($openWarnings > 0) {
            $recommendations[] = "يوجد {$openWarnings} تنبيه إنذار مبكر مفتوح — يُنصح بتكليف الموجه الطلابي بخطة تدخّل عاجلة.";
        }
        if ($pendingApprovals > 0) {
            $recommendations[] = "يوجد {$pendingApprovals} معاملة بانتظار اعتماد القائد — راجع قائمة الاعتمادات لتسريع الإنجاز.";
        }
        if (empty($recommendations)) {
            $recommendations[] = 'مؤشر الحاكم الذكي مستقر — جميع العمليات اليومية تسير ضمن النطاق المستهدف.';
        }

        return response()->json([
            'governor' => [
                'score' => $governorScore,
                'attendance_rate' => $attendanceRate,
                'open_warnings' => $openWarnings,
                'pending_approvals' => $pendingApprovals,
                'escalations' => $escalations,
                'total_late' => $totalLate,
                'recommendations' => $recommendations,
            ],
            'logs' => $logs->map(fn (SchoolDailyOperationLog $l) => [
                'id' => $l->id,
                'log_date' => $l->log_date?->toDateString(),
                'stage_name' => $l->stage_name,
                'present_count' => $l->present_count,
                'absent_count' => $l->absent_count,
                'late_count' => $l->late_count,
                'discipline_incidents' => $l->discipline_incidents,
                'status' => $l->status->value,
                'status_label' => $l->status->label(),
                'escalated_to_principal' => $l->escalated_to_principal,
                'notes' => $l->notes ?? '',
            ])->values(),
        ]);
    }

    public function store(StoreDailyOperationLogRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $escalated = (bool) ($v['escalated_to_principal'] ?? ($v['status'] === DailyOpsStatus::CRITICAL->value));

        $log = SchoolDailyOperationLog::create([
            'school_id' => $user->school_id,
            'log_date' => $v['log_date'],
            'stage_name' => trim($v['stage_name']),
            'present_count' => $v['present_count'],
            'absent_count' => $v['absent_count'],
            'late_count' => $v['late_count'],
            'discipline_incidents' => $v['discipline_incidents'],
            'status' => $v['status'],
            'escalated_to_principal' => $escalated,
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل رصد غرفة العمليات اليومية وتحديث مؤشر الحاكم الذكي.',
            'log' => ['id' => $log->id],
        ], 201);
    }

    public function destroy(Request $request, SchoolDailyOperationLog $log): JsonResponse
    {
        if ($log->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $log->delete();

        return response()->json(['message' => 'تم حذف سجل الرصد اليومي.']);
    }
}
