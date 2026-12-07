<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\SubmitStudentIntakeRequest;
use App\Models\StudentIntakeForm;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudentIntakePublicController extends Controller
{
    public function show(string $token): Response
    {
        $intake = StudentIntakeForm::with('school:id,name,stage,city')
            ->where('token', $token)
            ->firstOrFail();

        return Inertia::render('Public/StudentIntakeForm', [
            'intake' => [
                'token' => $intake->token,
                'status' => $intake->status,
                'is_locked' => $intake->status === StudentIntakeForm::STATUS_APPROVED,
                'student_name' => $intake->student_name,
                'grade' => $intake->grade ?? '',
                'classroom' => $intake->classroom ?? '',
                'guardian_name' => $intake->guardian_name ?? '',
                'parent_phone' => $intake->parent_phone ?? '',
                'payload' => $intake->payload ?? [],
                'parent_signature' => $intake->parent_signature,
                'submitted_at' => $intake->submitted_at?->format('Y-m-d H:i'),
            ],
            'school' => [
                'name' => $intake->school?->name ?? 'المدرسة',
                'stage' => $intake->school?->stage ?? '',
                'city' => $intake->school?->city ?? '',
            ],
        ]);
    }

    public function submit(SubmitStudentIntakeRequest $request, string $token): JsonResponse
    {
        $intake = StudentIntakeForm::where('token', $token)->firstOrFail();

        if ($intake->status === StudentIntakeForm::STATUS_APPROVED) {
            return response()->json([
                'message' => 'تم اعتماد هذه الاستمارة مسبقاً من الموجّه الطلابي ولا يمكن تعديلها.',
            ], 422);
        }

        $validated = $request->validated();

        $intake->update([
            'student_name' => trim($validated['student_name']),
            'grade' => $validated['grade'] ?? $intake->grade,
            'classroom' => $validated['classroom'] ?? $intake->classroom,
            'guardian_name' => trim($validated['guardian_name']),
            'parent_phone' => trim($validated['parent_phone']),
            'payload' => $validated['payload'],
            'parent_signature' => $validated['parent_signature'] ?? $intake->parent_signature,
            'status' => StudentIntakeForm::STATUS_SUBMITTED,
            'submitted_at' => now(),
        ]);

        return response()->json([
            'message' => 'شكراً لتعاونكم! تم إرسال استمارة بيانات الطالب بنجاح إلى الموجّه الطلابي للمراجعة والاعتماد.',
            'submitted_at' => $intake->submitted_at?->format('Y-m-d H:i'),
        ]);
    }
}
