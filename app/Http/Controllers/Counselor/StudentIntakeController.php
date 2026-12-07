<?php

namespace App\Http\Controllers\Counselor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Counselor\CreateIntakeLinkRequest;
use App\Http\Requests\Counselor\ReviewIntakeFormRequest;
use App\Models\Student;
use App\Models\StudentIntakeForm;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentIntakeController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('grade')
            ->orderBy('name')
            ->get(['id', 'name', 'grade', 'classroom', 'guardian_name', 'parent_phone']);

        return Inertia::render('Counselor/StudentIntake', [
            'students' => $students,
            'schoolName' => $request->user()->school?->name ?? '',
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = StudentIntakeForm::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'pending_parent' => (clone $baseQuery)->where('status', StudentIntakeForm::STATUS_PENDING_PARENT)->count(),
            'submitted' => (clone $baseQuery)->where('status', StudentIntakeForm::STATUS_SUBMITTED)->count(),
            'approved' => (clone $baseQuery)->where('status', StudentIntakeForm::STATUS_APPROVED)->count(),
        ];

        $query = (clone $baseQuery)->with(['reviewer:id,name']);

        if ($status = trim((string) $request->input('status', ''))) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('student_name', 'like', "%{$search}%")
                    ->orWhere('guardian_name', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%")
                    ->orWhere('grade', 'like', "%{$search}%");
            });
        }

        $records = $query
            ->orderByRaw("CASE WHEN status = 'submitted' THEN 0 WHEN status = 'pending_parent' THEN 1 ELSE 2 END")
            ->latest('updated_at')
            ->get()
            ->map(fn (StudentIntakeForm $item) => [
                'id' => $item->id,
                'student_id' => $item->student_id,
                'token' => $item->token,
                'public_url' => route('public.student-intake.show', ['token' => $item->token]),
                'status' => $item->status,
                'status_label' => $item->statusLabel(),
                'student_name' => $item->student_name,
                'grade' => $item->grade ?? '',
                'classroom' => $item->classroom ?? '',
                'guardian_name' => $item->guardian_name ?? '',
                'parent_phone' => $item->parent_phone ?? '',
                'risk_level' => data_get($item->counselor_notes, 'risk_level', 'normal'),
                'synced_to_student' => (bool) $item->synced_to_student,
                'submitted_at' => $item->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $item->approved_at?->format('Y-m-d H:i'),
                'created_at' => $item->created_at?->format('Y-m-d'),
            ]);

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function store(CreateIntakeLinkRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $student = null;
        if (! empty($validated['student_id'])) {
            $student = Student::where('school_id', $user->school_id)
                ->findOrFail($validated['student_id']);
        }

        $intake = StudentIntakeForm::create([
            'school_id' => $user->school_id,
            'student_id' => $student?->id,
            'created_by' => $user->id,
            'token' => Str::random(40),
            'status' => StudentIntakeForm::STATUS_PENDING_PARENT,
            'student_name' => $student ? $student->name : trim((string) $validated['student_name']),
            'grade' => $student?->grade ?? ($validated['grade'] ?? null),
            'classroom' => $student?->classroom ?? ($validated['classroom'] ?? null),
            'guardian_name' => $student?->guardian_name,
            'parent_phone' => $student?->parent_phone ?? ($validated['parent_phone'] ?? null),
            'payload' => [
                'national_id' => $student?->national_id ?? '',
                'emergency_phone' => $student?->emergency_phone ?? '',
                'health_status' => $student?->health_status ?? '',
                'transport_type' => $student?->transport_type ?? '',
                'address' => $student?->address ?? '',
            ],
        ]);

        return response()->json([
            'message' => 'تم إنشاء رابط استمارة بيانات الطالب الشاملة بنجاح.',
            'record' => [
                'id' => $intake->id,
                'token' => $intake->token,
                'public_url' => route('public.student-intake.show', ['token' => $intake->token]),
                'student_name' => $intake->student_name,
                'parent_phone' => $intake->parent_phone ?? '',
                'status' => $intake->status,
                'status_label' => $intake->statusLabel(),
            ],
        ], 201);
    }

    public function show(Request $request, StudentIntakeForm $intakeForm): JsonResponse
    {
        if ($intakeForm->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذه الاستمارة.');
        }

        $intakeForm->load(['reviewer:id,name']);

        return response()->json([
            'record' => [
                'id' => $intakeForm->id,
                'student_id' => $intakeForm->student_id,
                'token' => $intakeForm->token,
                'public_url' => route('public.student-intake.show', ['token' => $intakeForm->token]),
                'status' => $intakeForm->status,
                'status_label' => $intakeForm->statusLabel(),
                'student_name' => $intakeForm->student_name,
                'grade' => $intakeForm->grade ?? '',
                'classroom' => $intakeForm->classroom ?? '',
                'guardian_name' => $intakeForm->guardian_name ?? '',
                'parent_phone' => $intakeForm->parent_phone ?? '',
                'payload' => $intakeForm->payload ?? [],
                'counselor_notes' => $intakeForm->counselor_notes ?? [
                    'risk_level' => 'normal',
                    'assessment' => '',
                    'intervention_plan' => '',
                    'confidential_notes' => '',
                ],
                'parent_signature' => $intakeForm->parent_signature,
                'counselor_signature' => $intakeForm->counselor_signature,
                'reviewer_name' => $intakeForm->reviewer?->name ?? '',
                'synced_to_student' => (bool) $intakeForm->synced_to_student,
                'submitted_at' => $intakeForm->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $intakeForm->approved_at?->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function review(ReviewIntakeFormRequest $request, StudentIntakeForm $intakeForm): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $isApprove = $validated['action'] === 'approve';
        $shouldSync = $isApprove && (bool) ($validated['sync_to_student'] ?? true);

        $updateData = [
            'counselor_notes' => $validated['counselor_notes'] ?? $intakeForm->counselor_notes,
            'reviewed_by' => $user->id,
        ];

        if ($isApprove) {
            $updateData['status'] = StudentIntakeForm::STATUS_APPROVED;
            $updateData['approved_at'] = now();
            $updateData['counselor_signature'] = $user->signature_data;
        }

        $synced = false;
        if ($shouldSync && $intakeForm->student_id) {
            $student = Student::where('school_id', $user->school_id)->find($intakeForm->student_id);
            if ($student) {
                $payload = $intakeForm->payload ?? [];
                $studentUpdate = array_filter([
                    'guardian_name' => $intakeForm->guardian_name ?: null,
                    'parent_phone' => $intakeForm->parent_phone ?: null,
                    'emergency_phone' => data_get($payload, 'emergency_phone') ?: null,
                    'health_status' => data_get($payload, 'health_status') ?: null,
                    'transport_type' => data_get($payload, 'transport_type') ?: null,
                    'address' => data_get($payload, 'address') ?: null,
                ], fn ($val) => $val !== null && $val !== '');

                if (! empty($studentUpdate)) {
                    $student->update($studentUpdate);
                    $synced = true;
                }
            }
        }

        if ($synced) {
            $updateData['synced_to_student'] = true;
        }

        $intakeForm->update($updateData);

        return response()->json([
            'message' => $isApprove
                ? ($synced
                    ? 'تم اعتماد الاستمارة ومزامنة البيانات الأساسية في سجل الطالب بنجاح.'
                    : 'تم اعتماد الاستمارة وحفظ تقييم الموجّه بنجاح.')
                : 'تم حفظ ملاحظات الموجّه الطلابي بنجاح.',
            'record' => [
                'id' => $intakeForm->id,
                'status' => $intakeForm->status,
                'status_label' => $intakeForm->statusLabel(),
                'synced_to_student' => (bool) $intakeForm->synced_to_student,
                'approved_at' => $intakeForm->approved_at?->format('Y-m-d H:i'),
                'counselor_signature' => $intakeForm->counselor_signature,
            ],
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $schoolId = $request->user()->school_id;
        $rows = StudentIntakeForm::where('school_id', $schoolId)->latest()->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'اسم الطالب',
                'الصف',
                'الفصل',
                'ولي الأمر',
                'جوال ولي الأمر',
                'رقم الطوارئ',
                'الحالة الصحية',
                'الوضع الاقتصادي',
                'الحالة',
                'تاريخ الإرسال',
            ]);

            foreach ($rows as $row) {
                $p = $row->payload ?? [];
                fputcsv($out, [
                    $row->student_name,
                    $row->grade ?? '',
                    $row->classroom ?? '',
                    $row->guardian_name ?? '',
                    $row->parent_phone ?? '',
                    data_get($p, 'emergency_phone', ''),
                    data_get($p, 'health_status', ''),
                    data_get($p, 'economic_status', ''),
                    $row->statusLabel(),
                    $row->submitted_at?->format('Y-m-d H:i') ?? '',
                ]);
            }

            fclose($out);
        }, 'student-intake-forms-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function destroy(Request $request, StudentIntakeForm $intakeForm): JsonResponse
    {
        if ($intakeForm->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الاستمارة.');
        }

        $intakeForm->delete();

        return response()->json([
            'message' => 'تم حذف الاستمارة بنجاح.',
        ]);
    }
}
