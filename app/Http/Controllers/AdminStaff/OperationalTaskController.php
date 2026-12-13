<?php

namespace App\Http\Controllers\AdminStaff;

use App\Enums\AdminOperationalDomain;
use App\Enums\AdminOperationalTaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminStaff\StoreAdminOperationalTaskRequest;
use App\Http\Requests\AdminStaff\UpdateAdminOperationalTaskRequest;
use App\Models\AdminOperationalTask;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OperationalTaskController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('AdminStaff/OperationalPlan', [
            'domains' => collect(AdminOperationalDomain::cases())->map(fn (AdminOperationalDomain $d) => [
                'value' => $d->value,
                'label' => $d->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = AdminOperationalTask::query()->where('school_id', $schoolId);

        if ($term = (int) $request->input('term', 0)) {
            if (in_array($term, [1, 2, 3], true)) {
                $baseQuery->where('term', $term);
            }
        }

        $total = (clone $baseQuery)->count();
        $completed = (clone $baseQuery)->where('status', AdminOperationalTaskStatus::COMPLETED->value)->count();
        $inProgress = $total - $completed;
        $completionRate = $total > 0 ? (int) round(($completed / $total) * 100) : 0;

        $byDomain = [];
        foreach (AdminOperationalDomain::cases() as $domain) {
            $domTotal = (clone $baseQuery)->where('domain', $domain->value)->count();
            $domDone = (clone $baseQuery)
                ->where('domain', $domain->value)
                ->where('status', AdminOperationalTaskStatus::COMPLETED->value)
                ->count();
            $byDomain[$domain->value] = [
                'label' => $domain->label(),
                'total' => $domTotal,
                'completed' => $domDone,
            ];
        }

        $query = (clone $baseQuery)->with('creator:id,name');

        if ($domain = AdminOperationalDomain::tryFrom((string) $request->input('domain', ''))) {
            $query->where('domain', $domain->value);
        }

        if ($status = AdminOperationalTaskStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('target_indicator', 'like', "%{$search}%")
                    ->orWhere('evidence_summary', 'like', "%{$search}%");
            });
        }

        $tasks = $query
            ->orderByRaw("CASE WHEN status = 'in_progress' THEN 0 ELSE 1 END")
            ->latest('id')
            ->get()
            ->map(fn (AdminOperationalTask $task) => [
                'id' => $task->id,
                'domain' => $task->domain->value,
                'domain_label' => $task->domain->label(),
                'term' => $task->term,
                'title' => $task->title,
                'target_indicator' => $task->target_indicator ?? '',
                'evidence_summary' => $task->evidence_summary ?? '',
                'evidence_link' => $task->evidence_link ?? '',
                'status' => $task->status->value,
                'status_label' => $task->status->label(),
                'due_date' => $task->due_date?->toDateString(),
                'completed_at' => $task->completed_at?->format('Y-m-d'),
                'creator_name' => $task->creator?->name ?? '',
            ]);

        return response()->json([
            'tasks' => $tasks,
            'stats' => [
                'total' => $total,
                'completed' => $completed,
                'in_progress' => $inProgress,
                'completion_rate' => $completionRate,
                'by_domain' => $byDomain,
            ],
        ]);
    }

    public function store(StoreAdminOperationalTaskRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $task = AdminOperationalTask::create([
            'school_id' => $user->school_id,
            'created_by' => $user->id,
            'domain' => $validated['domain'],
            'term' => $validated['term'],
            'title' => trim($validated['title']),
            'target_indicator' => $validated['target_indicator'] ?? null,
            'evidence_summary' => $validated['evidence_summary'] ?? null,
            'evidence_link' => $validated['evidence_link'] ?? null,
            'status' => AdminOperationalTaskStatus::IN_PROGRESS,
            'due_date' => $validated['due_date'] ?? null,
        ]);

        return response()->json([
            'message' => 'تمت إضافة البند التشغيلي والشاهد بنجاح.',
            'task' => [
                'id' => $task->id,
                'status' => $task->status->value,
                'status_label' => $task->status->label(),
            ],
        ], 201);
    }

    public function update(UpdateAdminOperationalTaskRequest $request, AdminOperationalTask $operationalTask): JsonResponse
    {
        $validated = $request->validated();

        if (isset($validated['status'])) {
            if ($validated['status'] === AdminOperationalTaskStatus::COMPLETED->value && ! $operationalTask->completed_at) {
                $validated['completed_at'] = now();
            } elseif ($validated['status'] !== AdminOperationalTaskStatus::COMPLETED->value) {
                $validated['completed_at'] = null;
            }
        }

        $operationalTask->update($validated);
        $operationalTask->refresh();

        return response()->json([
            'message' => 'تم تحديث حالة البند التشغيلي بنجاح.',
            'task' => [
                'id' => $operationalTask->id,
                'status' => $operationalTask->status->value,
                'status_label' => $operationalTask->status->label(),
                'completed_at' => $operationalTask->completed_at?->format('Y-m-d'),
            ],
        ]);
    }

    public function destroy(Request $request, AdminOperationalTask $operationalTask): JsonResponse
    {
        if ($operationalTask->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا البند.');
        }

        $operationalTask->delete();

        return response()->json([
            'message' => 'تم حذف البند التشغيلي بنجاح.',
        ]);
    }
}
