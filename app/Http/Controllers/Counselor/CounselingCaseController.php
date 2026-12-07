<?php

namespace App\Http\Controllers\Counselor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Counselor\StoreCounselingCaseRequest;
use App\Http\Requests\Counselor\StoreCounselingSessionRequest;
use App\Http\Requests\Counselor\UpdateCounselingCaseRequest;
use App\Models\CounselingCase;
use App\Models\CounselingSession;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CounselingCaseController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('grade')
            ->orderBy('name')
            ->get(['id', 'name', 'grade', 'classroom']);

        return Inertia::render('Counselor/Cases', [
            'students' => $students,
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = CounselingCase::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'open' => (clone $baseQuery)->where('status', CounselingCase::STATUS_OPEN)->count(),
            'in_progress' => (clone $baseQuery)->where('status', CounselingCase::STATUS_IN_PROGRESS)->count(),
            'closed' => (clone $baseQuery)->where('status', CounselingCase::STATUS_CLOSED)->count(),
            'high' => (clone $baseQuery)->where('severity', 'high')->where('status', '!=', CounselingCase::STATUS_CLOSED)->count(),
        ];

        $query = (clone $baseQuery)->withCount('sessions');

        if ($status = trim((string) $request->input('status', ''))) {
            $query->where('status', $status);
        }

        if ($category = trim((string) $request->input('category', ''))) {
            $query->where('category', $category);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('student_name', 'like', "%{$search}%")
                    ->orWhere('case_number', 'like', "%{$search}%")
                    ->orWhere('summary', 'like', "%{$search}%");
            });
        }

        $cases = $query
            ->orderByRaw("CASE WHEN status = 'closed' THEN 1 ELSE 0 END")
            ->orderByRaw("CASE WHEN severity = 'high' THEN 0 WHEN severity = 'medium' THEN 1 ELSE 2 END")
            ->latest('updated_at')
            ->get()
            ->map(fn (CounselingCase $item) => [
                'id' => $item->id,
                'case_number' => $item->case_number,
                'student_id' => $item->student_id,
                'student_name' => $item->student_name,
                'grade' => $item->grade ?? '',
                'classroom' => $item->classroom ?? '',
                'category' => $item->category,
                'category_label' => $item->categoryLabel(),
                'severity' => $item->severity,
                'severity_label' => $item->severityLabel(),
                'status' => $item->status,
                'status_label' => $item->statusLabel(),
                'referral_source' => $item->referral_source ?? '',
                'sessions_count' => $item->sessions_count,
                'opened_at' => $item->opened_at?->toDateString(),
                'closed_at' => $item->closed_at?->toDateString(),
            ]);

        return response()->json([
            'cases' => $cases,
            'counts' => $counts,
        ]);
    }

    public function store(StoreCounselingCaseRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $student = null;
        if (! empty($validated['student_id'])) {
            $student = Student::where('school_id', $user->school_id)->findOrFail($validated['student_id']);
        }

        $nextSeq = CounselingCase::withTrashed()->where('school_id', $user->school_id)->count() + 1;
        $caseNumber = sprintf('CS-%s-%03d', now()->format('Y'), $nextSeq);

        $case = CounselingCase::create([
            'school_id' => $user->school_id,
            'student_id' => $student?->id,
            'counselor_id' => $user->id,
            'case_number' => $caseNumber,
            'student_name' => $student ? $student->name : trim((string) $validated['student_name']),
            'grade' => $student?->grade ?? ($validated['grade'] ?? null),
            'classroom' => $student?->classroom ?? ($validated['classroom'] ?? null),
            'category' => $validated['category'],
            'severity' => $validated['severity'],
            'status' => CounselingCase::STATUS_OPEN,
            'referral_source' => $validated['referral_source'] ?? null,
            'summary' => trim($validated['summary']),
            'intervention_plan' => $validated['intervention_plan'] ?? null,
            'opened_at' => $validated['opened_at'] ?? now()->toDateString(),
        ]);

        return response()->json([
            'message' => 'تم فتح ملف الحالة الإرشادية السرية بنجاح.',
            'case' => [
                'id' => $case->id,
                'case_number' => $case->case_number,
                'student_name' => $case->student_name,
                'status' => $case->status,
                'status_label' => $case->statusLabel(),
            ],
        ], 201);
    }

    public function show(Request $request, CounselingCase $counselingCase): JsonResponse
    {
        if ($counselingCase->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذه الحالة السرية.');
        }

        $counselingCase->load(['counselor:id,name', 'sessions.counselor:id,name']);

        return response()->json([
            'case' => [
                'id' => $counselingCase->id,
                'case_number' => $counselingCase->case_number,
                'student_id' => $counselingCase->student_id,
                'student_name' => $counselingCase->student_name,
                'grade' => $counselingCase->grade ?? '',
                'classroom' => $counselingCase->classroom ?? '',
                'category' => $counselingCase->category,
                'category_label' => $counselingCase->categoryLabel(),
                'severity' => $counselingCase->severity,
                'severity_label' => $counselingCase->severityLabel(),
                'status' => $counselingCase->status,
                'status_label' => $counselingCase->statusLabel(),
                'referral_source' => $counselingCase->referral_source ?? '',
                'summary' => $counselingCase->summary,
                'intervention_plan' => $counselingCase->intervention_plan ?? '',
                'outcome_notes' => $counselingCase->outcome_notes ?? '',
                'opened_at' => $counselingCase->opened_at?->toDateString(),
                'closed_at' => $counselingCase->closed_at?->toDateString(),
                'counselor_name' => $counselingCase->counselor?->name ?? '',
                'sessions' => $counselingCase->sessions->map(fn (CounselingSession $s) => [
                    'id' => $s->id,
                    'session_date' => $s->session_date?->toDateString(),
                    'session_type' => $s->session_type,
                    'session_type_label' => $s->sessionTypeLabel(),
                    'notes' => $s->notes,
                    'recommendations' => $s->recommendations ?? '',
                    'next_session_date' => $s->next_session_date?->toDateString(),
                    'counselor_name' => $s->counselor?->name ?? '',
                ])->values(),
            ],
        ]);
    }

    public function update(UpdateCounselingCaseRequest $request, CounselingCase $counselingCase): JsonResponse
    {
        $validated = $request->validated();

        if (isset($validated['status'])) {
            if ($validated['status'] === CounselingCase::STATUS_CLOSED && ! $counselingCase->closed_at) {
                $validated['closed_at'] = now()->toDateString();
            } elseif ($validated['status'] !== CounselingCase::STATUS_CLOSED) {
                $validated['closed_at'] = null;
            }
        }

        $counselingCase->update($validated);
        $counselingCase->refresh();

        return response()->json([
            'message' => 'تم تحديث ملف الحالة بنجاح.',
            'case' => [
                'id' => $counselingCase->id,
                'status' => $counselingCase->status,
                'status_label' => $counselingCase->statusLabel(),
                'severity' => $counselingCase->severity,
                'severity_label' => $counselingCase->severityLabel(),
                'closed_at' => $counselingCase->closed_at?->toDateString(),
            ],
        ]);
    }

    public function storeSession(StoreCounselingSessionRequest $request, CounselingCase $counselingCase): JsonResponse
    {
        $validated = $request->validated();

        $session = CounselingSession::create([
            'counseling_case_id' => $counselingCase->id,
            'school_id' => $request->user()->school_id,
            'counselor_id' => $request->user()->id,
            'session_date' => $validated['session_date'],
            'session_type' => $validated['session_type'],
            'notes' => trim($validated['notes']),
            'recommendations' => $validated['recommendations'] ?? null,
            'next_session_date' => $validated['next_session_date'] ?? null,
        ]);

        if ($counselingCase->status === CounselingCase::STATUS_OPEN) {
            $counselingCase->update(['status' => CounselingCase::STATUS_IN_PROGRESS]);
        }

        return response()->json([
            'message' => 'تم توثيق الجلسة الإرشادية بنجاح.',
            'session' => [
                'id' => $session->id,
                'session_date' => $session->session_date?->toDateString(),
                'session_type' => $session->session_type,
                'session_type_label' => $session->sessionTypeLabel(),
                'notes' => $session->notes,
                'recommendations' => $session->recommendations ?? '',
                'next_session_date' => $session->next_session_date?->toDateString(),
                'counselor_name' => $request->user()->name,
            ],
            'case_status' => $counselingCase->fresh()->status,
            'case_status_label' => $counselingCase->fresh()->statusLabel(),
        ], 201);
    }

    public function destroySession(Request $request, CounselingCase $counselingCase, CounselingSession $session): JsonResponse
    {
        if (
            $counselingCase->school_id !== $request->user()->school_id ||
            $session->counseling_case_id !== $counselingCase->id
        ) {
            abort(403, 'غير مصرح لك بحذف هذه الجلسة.');
        }

        $session->delete();

        return response()->json([
            'message' => 'تم حذف الجلسة بنجاح.',
        ]);
    }

    public function destroy(Request $request, CounselingCase $counselingCase): JsonResponse
    {
        if ($counselingCase->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الحالة.');
        }

        $counselingCase->delete();

        return response()->json([
            'message' => 'تم حذف ملف الحالة بنجاح.',
        ]);
    }
}
