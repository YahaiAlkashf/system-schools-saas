<?php

namespace App\Http\Controllers\Principal;

use App\Enums\WarningAlertStatus;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use App\Enums\WhatsAppMessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreEarlyWarningRequest;
use App\Http\Requests\Principal\UpdateEarlyWarningRequest;
use App\Models\SchoolEarlyWarning;
use App\Models\SchoolExamSubmission;
use App\Models\Student;
use App\Services\EarlyWarningSyncService;
use App\Services\GowaWhatsAppService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EarlyWarningController extends Controller
{
    public function __construct(
        private readonly GowaWhatsAppService $gowa,
        private readonly EarlyWarningSyncService $syncService,
    ) {}

    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $students = Student::where('school_id', $schoolId)
            ->orderBy('name')
            ->limit(200)
            ->get(['id', 'name', 'grade', 'classroom', 'parent_phone']);

        return Inertia::render('Principal/EarlyWarning', [
            'schoolName' => $request->user()->school?->name ?? '',
            'students' => $students,
            'categories' => collect(WarningCategory::cases())->map(fn (WarningCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'riskLevels' => collect(WarningRiskLevel::cases())->map(fn (WarningRiskLevel $r) => [
                'value' => $r->value,
                'label' => $r->label(),
            ])->values(),
            'statuses' => collect(WarningAlertStatus::cases())->map(fn (WarningAlertStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $base = SchoolEarlyWarning::where('school_id', $schoolId);
        $all = (clone $base)->get();

        $stats = [
            'total_alerts' => $all->count(),
            'open_alerts' => $all->where('status', WarningAlertStatus::OPEN)->count(),
            'high_critical' => $all->whereIn('risk_level', [WarningRiskLevel::HIGH, WarningRiskLevel::CRITICAL])->count(),
            'health_alerts' => $all->where('category', WarningCategory::HEALTH_CONCERN)->count(),
            'resolved' => $all->where('status', WarningAlertStatus::RESOLVED)->count(),
        ];

        $query = clone $base;
        if ($risk = WarningRiskLevel::tryFrom((string) $request->input('risk_level', ''))) {
            $query->where('risk_level', $risk->value);
        }
        if ($category = WarningCategory::tryFrom((string) $request->input('category', ''))) {
            $query->where('category', $category->value);
        }
        if ($status = WarningAlertStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        $warnings = $query->latest('id')->get()->map(fn (SchoolEarlyWarning $w) => [
            'id' => $w->id,
            'health_record_id' => $w->health_record_id,
            'student_name' => $w->student_name,
            'classroom_name' => $w->classroom_name ?? '',
            'parent_phone' => $w->parent_phone ?? '',
            'category' => $w->category->value,
            'category_label' => $w->category->label(),
            'risk_level' => $w->risk_level->value,
            'risk_label' => $w->risk_level->label(),
            'status' => $w->status->value,
            'status_label' => $w->status->label(),
            'indicator_details' => $w->indicator_details,
            'intervention_plan' => $w->intervention_plan ?? '',
            'parent_notified_at' => $w->parent_notified_at?->format('Y-m-d H:i'),
        ]);

        return response()->json([
            'stats' => $stats,
            'warnings' => $warnings,
        ]);
    }

    /**
     * Auto-scan failed exam submissions (< 50%) and high/critical clinic health records
     * and raise Early Warning alerts automatically without duplicates.
     */
    public function autoScan(Request $request): JsonResponse
    {
        $user = $request->user();
        $failedSubs = SchoolExamSubmission::with(['exam:id,title,subject_name', 'student:id,parent_phone'])
            ->where('school_id', $user->school_id)
            ->where('passed', false)
            ->get();

        $examsCreated = 0;
        foreach ($failedSubs as $sub) {
            $details = "تدنّي نتيجة الاختبار ({$sub->exam?->title}) بنسبة {$sub->percentage}% ({$sub->score}/{$sub->max_score}).";
            $exists = SchoolEarlyWarning::where('school_id', $user->school_id)
                ->where('student_name', $sub->student_name)
                ->where('indicator_details', $details)
                ->exists();

            if (! $exists) {
                SchoolEarlyWarning::create([
                    'school_id' => $user->school_id,
                    'student_id' => $sub->student_id,
                    'student_name' => $sub->student_name,
                    'classroom_name' => $sub->classroom_name,
                    'parent_phone' => $sub->student?->parent_phone,
                    'category' => WarningCategory::LOW_ACHIEVEMENT,
                    'risk_level' => $sub->percentage < 30 ? WarningRiskLevel::CRITICAL : WarningRiskLevel::HIGH,
                    'status' => WarningAlertStatus::OPEN,
                    'indicator_details' => $details,
                    'intervention_plan' => 'إحالة للخطة العلاجية ومتابعة الفاقد التعليمي مع معلم المادة.',
                    'created_by' => $user->id,
                ]);
                $examsCreated++;
            }
        }

        $healthCreated = $this->syncService->scanHealthRecordsForSchool($user->school_id, $user->id);
        $created = $examsCreated + $healthCreated;

        if ($created > 0) {
            $parts = [];
            if ($examsCreated > 0) {
                $parts[] = "{$examsCreated} من نتائج الاختبارات";
            }
            if ($healthCreated > 0) {
                $parts[] = "{$healthCreated} من العيادة الصحية";
            }
            $message = "تم رصد {$created} تنبيه إنذار مبكر تلقائياً (" . implode(' و ', $parts) . ').';
        } else {
            $message = 'لا توجد حالات تعثّر دراسي أو حالات صحية حرجة جديدة غير مرصودة حالياً.';
        }

        return response()->json([
            'message' => $message,
            'created' => $created,
            'exams_created' => $examsCreated,
            'health_created' => $healthCreated,
        ]);
    }

    public function store(StoreEarlyWarningRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $w = SchoolEarlyWarning::create([
            'school_id' => $user->school_id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'parent_phone' => $v['parent_phone'] ?? null,
            'category' => $v['category'],
            'risk_level' => $v['risk_level'],
            'status' => $v['status'] ?? WarningAlertStatus::OPEN,
            'indicator_details' => trim($v['indicator_details']),
            'intervention_plan' => $v['intervention_plan'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل تنبيه الإنذار المبكر بنجاح.',
            'warning' => ['id' => $w->id],
        ], 201);
    }

    public function update(UpdateEarlyWarningRequest $request, SchoolEarlyWarning $warning): JsonResponse
    {
        $warning->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث حالة التنبيه بنجاح.',
            'warning' => ['id' => $warning->id, 'status' => $warning->fresh()->status->value],
        ]);
    }

    public function notifyParent(Request $request, SchoolEarlyWarning $warning): JsonResponse
    {
        if ($warning->school_id !== $request->user()->school_id) {
            abort(403);
        }
        if (empty($warning->parent_phone)) {
            return response()->json(['message' => 'لا يوجد رقم جوال لولي الأمر مسجّل في هذا التنبيه.'], 422);
        }

        $school = $request->user()->school;
        $body = "السلام عليكم ولي أمر الطالب ({$warning->student_name})،\nتنبيه مبكر من {$school->name} ({$warning->category->label()}):\n{$warning->indicator_details}\nنأمل التواصل مع إدارة المدرسة والمرشد الطلابي لدعم الطالب.";

        $this->gowa->sendText(
            $school,
            $warning->parent_phone,
            $body,
            WhatsAppMessageType::ABSENCE_LATE,
            $warning->student_name,
            $request->user()->id
        );

        $warning->update(['parent_notified_at' => now()]);

        return response()->json([
            'message' => 'تم إرسال تنبيه الإنذار المبكر لولي الأمر عبر واتساب المدرسة بنجاح.',
            'parent_notified_at' => $warning->fresh()->parent_notified_at?->format('Y-m-d H:i'),
        ]);
    }

    public function destroy(Request $request, SchoolEarlyWarning $warning): JsonResponse
    {
        if ($warning->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $warning->delete();

        return response()->json(['message' => 'تم حذف التنبيه.']);
    }
}
