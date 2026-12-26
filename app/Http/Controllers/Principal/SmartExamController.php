<?php

namespace App\Http\Controllers\Principal;

use App\Enums\BloomLevel;
use App\Enums\ExamStatus;
use App\Enums\QuestionDifficulty;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreExamSubmissionRequest;
use App\Http\Requests\Principal\StoreSchoolQuestionRequest;
use App\Http\Requests\Principal\StoreSmartExamRequest;
use App\Models\SchoolExamSubmission;
use App\Models\SchoolQuestion;
use App\Models\SchoolSmartExam;
use App\Models\SchoolSubject;
use App\Models\Student;
use App\Services\AiExamGraderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SmartExamController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $students = Student::where('school_id', $schoolId)
            ->orderBy('name')
            ->limit(200)
            ->get(['id', 'name', 'grade', 'classroom']);

        return Inertia::render('Principal/SmartExams', [
            'schoolName' => $request->user()->school?->name ?? '',
            'students' => $students,
            'bloomLevels' => collect(BloomLevel::cases())->map(fn (BloomLevel $b) => [
                'value' => $b->value,
                'label' => $b->label(),
            ])->values(),
            'difficulties' => collect(QuestionDifficulty::cases())->map(fn (QuestionDifficulty $d) => [
                'value' => $d->value,
                'label' => $d->label(),
            ])->values(),
            'examStatuses' => collect(ExamStatus::cases())->map(fn (ExamStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $questions = SchoolQuestion::where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (SchoolQuestion $q) => [
                'id' => $q->id,
                'subject_name' => $q->subject_name,
                'grade_name' => $q->grade_name,
                'unit_name' => $q->unit_name ?? '',
                'bloom_level' => $q->bloom_level->value,
                'bloom_label' => $q->bloom_level->label(),
                'difficulty' => $q->difficulty->value,
                'difficulty_label' => $q->difficulty->label(),
                'question_text' => $q->question_text,
                'options' => $q->options,
                'correct_option' => $q->correct_option,
                'points' => $q->points,
            ]);

        $exams = SchoolSmartExam::withCount('submissions')
            ->where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (SchoolSmartExam $e) => [
                'id' => $e->id,
                'exam_code' => $e->exam_code,
                'title' => $e->title,
                'subject_name' => $e->subject_name,
                'grade_name' => $e->grade_name,
                'exam_date' => $e->exam_date?->toDateString(),
                'duration_min' => $e->duration_min,
                'status' => $e->status->value,
                'status_label' => $e->status->label(),
                'question_ids' => $e->question_ids ?? [],
                'questions_count' => is_array($e->question_ids) ? count($e->question_ids) : 0,
                'total_points' => $e->total_points,
                'submissions_count' => $e->submissions_count ?? 0,
            ]);

        $questionCountsBySubject = $questions
            ->groupBy('subject_name')
            ->map(fn ($group) => $group->count());

        $schoolSubjects = SchoolSubject::where('school_id', $schoolId)
            ->orderBy('name')
            ->pluck('name');

        $subjects = $schoolSubjects
            ->merge($questions->pluck('subject_name'))
            ->merge($exams->pluck('subject_name'))
            ->map(fn ($s) => trim((string) $s))
            ->filter()
            ->unique()
            ->values()
            ->map(fn (string $name) => [
                'name' => $name,
                'questions_count' => (int) ($questionCountsBySubject->get($name) ?? 0),
            ]);

        return response()->json([
            'summary' => [
                'total_questions' => $questions->count(),
                'total_exams' => $exams->count(),
                'total_submissions' => (int) $exams->sum('submissions_count'),
            ],
            'subjects' => $subjects,
            'questions' => $questions,
            'exams' => $exams,
        ]);
    }

    public function seedQuestions(Request $request): JsonResponse
    {
        $user = $request->user();

        $samples = [
            ['الرياضيات', 'الأول الثانوي', 'المنطق والتبرير', BloomLevel::UNDERSTANDING, QuestionDifficulty::EASY, 'إذا كانت العبارة p صائبة والعبارة q خاطئة، فإن قيمة الصواب للعبارة (p ∧ q) هي:', ['A' => 'صائبة', 'B' => 'خاطئة', 'C' => 'غير محددة', 'D' => 'تعتمد على r'], 'B', 2],
            ['الرياضيات', 'الأول الثانوي', 'المستقيمات المتوازية', BloomLevel::APPLYING, QuestionDifficulty::MEDIUM, 'إذا قطع مستقيم مستقيمين متوازيين فإن كل زاويتين متبادلتين داخلياً تكونان:', ['A' => 'متكاملتين', 'B' => 'متتامتين', 'C' => 'متطابقتين', 'D' => 'قائمتين'], 'C', 2],
            ['الرياضيات', 'الأول الثانوي', 'الميل والمعادلات', BloomLevel::ANALYZING, QuestionDifficulty::HARD, 'ما ميل المستقيم العمودي على المستقيم y = 2x + 5؟', ['A' => '2', 'B' => '-2', 'C' => '1/2', 'D' => '-1/2'], 'D', 3],
            ['الرياضيات', 'الأول الثانوي', 'المثلثات المتطابقة', BloomLevel::REMEMBERING, QuestionDifficulty::EASY, 'مجموع قياسات الزوايا الداخلية لأي مثلث يساوي:', ['A' => '90°', 'B' => '180°', 'C' => '270°', 'D' => '360°'], 'B', 1],
            ['العلوم', 'الثالث المتوسط', 'الجدول الدوري', BloomLevel::REMEMBERING, QuestionDifficulty::EASY, 'العنصر الذي رمزه الكيميائي (O) هو:', ['A' => 'الهيدروجين', 'B' => 'الأكسجين', 'C' => 'الذهب', 'D' => 'الحديد'], 'B', 1],
            ['العلوم', 'الثالث المتوسط', 'القوى والحركة', BloomLevel::APPLYING, QuestionDifficulty::MEDIUM, 'وحدة قياس القوة في النظام الدولي للوحدات (SI) هي:', ['A' => 'الجول', 'B' => 'الواط', 'C' => 'النيوتن', 'D' => 'الباسكال'], 'C', 2],
            ['العلوم', 'الثالث المتوسط', 'الخلية والوراثة', BloomLevel::UNDERSTANDING, QuestionDifficulty::MEDIUM, 'العضية المسؤولة عن إنتاج الطاقة في الخلية هي:', ['A' => 'الميتوكوندريا', 'B' => 'الريبوسومات', 'C' => 'النواة', 'D' => 'الغشاء البلازمي'], 'A', 2],
            ['العلوم', 'الثالث المتوسط', 'الكهرباء والمغناطيسية', BloomLevel::ANALYZING, QuestionDifficulty::HARD, 'في قانون أوم، إذا تضاعف الجهد وثبتت المقاومة فإن التيار:', ['A' => 'يقل للنصف', 'B' => 'يبقى ثابتاً', 'C' => 'يتضاعف', 'D' => 'ينعدم'], 'C', 3],
            ['لغتي', 'الثالث المتوسط', 'الصنف اللغوي', BloomLevel::UNDERSTANDING, QuestionDifficulty::EASY, 'اسم الفاعل من الفعل الثلاثي (كَتَبَ) هو:', ['A' => 'مكتوب', 'B' => 'كاتب', 'C' => 'كتابة', 'D' => 'مكتب'], 'B', 1],
            ['لغتي', 'الثالث المتوسط', 'الوظيفة النحوية', BloomLevel::APPLYING, QuestionDifficulty::MEDIUM, 'علامة رفع جمع المذكر السالم هي:', ['A' => 'الضمة', 'B' => 'الألف', 'C' => 'الواو', 'D' => 'الياء'], 'C', 2],
            ['اللغة الإنجليزية', 'الأول الثانوي', 'Grammar & Tenses', BloomLevel::APPLYING, QuestionDifficulty::EASY, 'She _____ to school every morning.', ['A' => 'go', 'B' => 'goes', 'C' => 'going', 'D' => 'gone'], 'B', 1],
            ['اللغة الإنجليزية', 'الأول الثانوي', 'Reading Comprehension', BloomLevel::EVALUATING, QuestionDifficulty::MEDIUM, 'Which word is a synonym for "Essential"?', ['A' => 'Optional', 'B' => 'Necessary', 'C' => 'Rare', 'D' => 'Minor'], 'B', 2],
        ];

        $created = 0;
        foreach ($samples as [$sub, $grade, $unit, $bloom, $diff, $text, $opts, $correct, $pts]) {
            $exists = SchoolQuestion::where('school_id', $user->school_id)
                ->where('question_text', $text)
                ->exists();

            if (! $exists) {
                SchoolQuestion::create([
                    'school_id' => $user->school_id,
                    'subject_name' => $sub,
                    'grade_name' => $grade,
                    'unit_name' => $unit,
                    'bloom_level' => $bloom,
                    'difficulty' => $diff,
                    'question_text' => $text,
                    'options' => $opts,
                    'correct_option' => $correct,
                    'points' => $pts,
                    'created_by' => $user->id,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تمت تهيئة {$created} سؤالاً نموذجياً في بنك الأسئلة بنجاح."
                : 'الأسئلة النموذجية موجودة مسبقاً في بنك الأسئلة.',
            'created' => $created,
        ]);
    }

    public function storeQuestion(StoreSchoolQuestionRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $subjectName = trim($v['subject_name']);

        SchoolSubject::firstOrCreate(
            ['school_id' => $user->school_id, 'name' => $subjectName],
            ['created_by' => $user->id]
        );

        $q = SchoolQuestion::create([
            'school_id' => $user->school_id,
            'subject_name' => $subjectName,
            'grade_name' => trim($v['grade_name']),
            'unit_name' => $v['unit_name'] ?? null,
            'bloom_level' => $v['bloom_level'],
            'difficulty' => $v['difficulty'],
            'question_text' => trim($v['question_text']),
            'options' => $v['options'],
            'correct_option' => $v['correct_option'],
            'points' => (int) ($v['points'] ?? 1),
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تمت إضافة السؤال إلى بنك الأسئلة بنجاح.',
            'question' => ['id' => $q->id],
        ], 201);
    }

    public function destroyQuestion(Request $request, SchoolQuestion $question): JsonResponse
    {
        if ($question->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا السؤال.');
        }

        $question->delete();

        return response()->json(['message' => 'تم حذف السؤال من البنك.']);
    }

    public function storeExam(StoreSmartExamRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $questions = SchoolQuestion::where('school_id', $user->school_id)
            ->whereIn('id', $v['question_ids'])
            ->get();

        if ($questions->isEmpty()) {
            abort(422, 'يجب اختيار سؤال واحد على الأقل من بنك أسئلة المدرسة.');
        }

        $seq = SchoolSmartExam::withTrashed()->where('school_id', $user->school_id)->count() + 1;
        $code = sprintf('EXM-%d-%s-%04d', $user->school_id, now()->format('Y'), $seq);

        $exam = SchoolSmartExam::create([
            'school_id' => $user->school_id,
            'exam_code' => $code,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'title' => trim($v['title']),
            'subject_name' => trim($v['subject_name']),
            'grade_name' => trim($v['grade_name']),
            'exam_date' => $v['exam_date'] ?? now()->toDateString(),
            'duration_min' => (int) ($v['duration_min'] ?? 45),
            'status' => $v['status'] ?? ExamStatus::PUBLISHED,
            'question_ids' => $questions->pluck('id')->values()->all(),
            'total_points' => (int) $questions->sum('points'),
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إنشاء الاختبار وجدول المواصفات وورقة OMR/QR بنجاح.',
            'exam' => ['id' => $exam->id, 'exam_code' => $exam->exam_code],
        ], 201);
    }

    public function destroyExam(Request $request, SchoolSmartExam $exam): JsonResponse
    {
        if ($exam->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الاختبار.');
        }

        $exam->delete();

        return response()->json(['message' => 'تم حذف الاختبار بنجاح.']);
    }

    public function analytics(Request $request, SchoolSmartExam $exam): JsonResponse
    {
        if ($exam->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بعرض تحليل هذا الاختبار.');
        }

        $questions = SchoolQuestion::where('school_id', $exam->school_id)
            ->whereIn('id', $exam->question_ids ?? [])
            ->get()
            ->keyBy('id');

        $orderedQuestions = collect($exam->question_ids ?? [])
            ->map(fn ($id) => $questions->get($id))
            ->filter()
            ->values();

        $submissions = $exam->submissions()->latest('id')->get();
        $subCount = $submissions->count();

        // Specification Table (جدول المواصفات)
        $bloomDist = $orderedQuestions->groupBy(fn (SchoolQuestion $q) => $q->bloom_level->label())
            ->map(fn ($grp, $label) => ['label' => $label, 'count' => $grp->count(), 'points' => (int) $grp->sum('points')])
            ->values();

        $diffDist = $orderedQuestions->groupBy(fn (SchoolQuestion $q) => $q->difficulty->label())
            ->map(fn ($grp, $label) => ['label' => $label, 'count' => $grp->count(), 'points' => (int) $grp->sum('points')])
            ->values();

        // Per-question accuracy & Learning Loss Skills (< 60%)
        $questionStats = $orderedQuestions->map(function (SchoolQuestion $q, int $index) use ($submissions, $subCount) {
            $correctCount = 0;
            foreach ($submissions as $sub) {
                $ans = $sub->answers[(string) $q->id] ?? $sub->answers[$q->id] ?? null;
                if ($ans === $q->correct_option) {
                    $correctCount++;
                }
            }
            $accuracy = $subCount > 0 ? (int) round(($correctCount / $subCount) * 100) : 0;

            return [
                'order' => $index + 1,
                'id' => $q->id,
                'unit_name' => $q->unit_name ?: $q->subject_name,
                'question_text' => $q->question_text,
                'options' => $q->options,
                'correct_option' => $q->correct_option,
                'points' => $q->points,
                'bloom_label' => $q->bloom_level->label(),
                'difficulty_label' => $q->difficulty->label(),
                'accuracy_pct' => $accuracy,
                'is_learning_loss' => $subCount > 0 && $accuracy < 60,
            ];
        })->values();

        $learningLossSkills = $questionStats->where('is_learning_loss', true)->values();

        $avgPct = $subCount > 0 ? (int) round($submissions->avg('percentage')) : 0;
        $passRate = $subCount > 0 ? (int) round(($submissions->where('passed', true)->count() / $subCount) * 100) : 0;

        return response()->json([
            'exam' => [
                'id' => $exam->id,
                'exam_code' => $exam->exam_code,
                'title' => $exam->title,
                'subject_name' => $exam->subject_name,
                'grade_name' => $exam->grade_name,
                'exam_date' => $exam->exam_date?->toDateString(),
                'duration_min' => $exam->duration_min,
                'total_points' => $exam->total_points,
            ],
            'stats' => [
                'submissions_count' => $subCount,
                'avg_percentage' => $avgPct,
                'pass_rate' => $passRate,
                'highest_percentage' => $subCount > 0 ? (int) $submissions->max('percentage') : 0,
                'lowest_percentage' => $subCount > 0 ? (int) $submissions->min('percentage') : 0,
                'learning_loss_count' => $learningLossSkills->count(),
            ],
            'specification' => [
                'by_bloom' => $bloomDist,
                'by_difficulty' => $diffDist,
            ],
            'questions' => $questionStats,
            'learning_loss_skills' => $learningLossSkills,
            'submissions' => $submissions->map(fn (SchoolExamSubmission $s) => [
                'id' => $s->id,
                'student_name' => $s->student_name,
                'classroom_name' => $s->classroom_name ?? '',
                'score' => (float) $s->score,
                'max_score' => (float) $s->max_score,
                'percentage' => $s->percentage,
                'passed' => $s->passed,
            ]),
        ]);
    }

    public function storeSubmission(StoreExamSubmissionRequest $request, SchoolSmartExam $exam): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $questions = SchoolQuestion::where('school_id', $user->school_id)
            ->whereIn('id', $exam->question_ids ?? [])
            ->get();

        $score = 0.0;
        $maxScore = 0.0;
        foreach ($questions as $q) {
            $maxScore += (float) $q->points;
            $studentAns = $v['answers'][(string) $q->id] ?? $v['answers'][$q->id] ?? null;
            if ($studentAns === $q->correct_option) {
                $score += (float) $q->points;
            }
        }

        $percentage = $maxScore > 0 ? (int) round(($score / $maxScore) * 100) : 0;
        $passed = $percentage >= 50;

        $submission = SchoolExamSubmission::create([
            'school_id' => $user->school_id,
            'exam_id' => $exam->id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'answers' => $v['answers'],
            'score' => $score,
            'max_score' => $maxScore,
            'percentage' => $percentage,
            'passed' => $passed,
            'graded_by' => $user->id,
        ]);

        if ($exam->status !== ExamStatus::GRADED) {
            $exam->update(['status' => ExamStatus::GRADED]);
        }

        return response()->json([
            'message' => "تم التصحيح الآلي بنجاح — الدرجة: {$score} / {$maxScore} ({$percentage}%).",
            'submission' => [
                'id' => $submission->id,
                'score' => (float) $submission->score,
                'max_score' => (float) $submission->max_score,
                'percentage' => $submission->percentage,
                'passed' => $submission->passed,
            ],
        ], 201);
    }

    public function gradeFromImage(
        Request $request,
        SchoolSmartExam $exam,
        AiExamGraderService $aiGrader
    ): JsonResponse {
        $user = $request->user();
        if ($exam->school_id !== $user->school_id) {
            abort(403, 'غير مصرح لك بتصحيح هذا الاختبار.');
        }

        $v = $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:6144'],
            'student_id' => ['nullable', 'integer'],
            'student_name' => ['nullable', 'string', 'max:160'],
            'classroom_name' => ['nullable', 'string', 'max:80'],
            'auto_save' => ['nullable', 'boolean'],
        ], [
            'image.required' => 'يرجى رفع صورة ورقة إجابة الطالب.',
            'image.mimes' => 'الصيغ المدعومة هي JPG أو PNG أو WEBP.',
            'image.max' => 'حجم الصورة يجب ألا يتجاوز 6 ميجابايت.',
        ]);

        $result = $aiGrader->gradeFromImage($user->school, $user->id, $exam, $request->file('image'));

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['message'] ?? 'تعذّر تحليل صورة ورقة الامتحان.',
                'error_code' => $result['error_code'] ?? null,
                'quota' => $result['quota'] ?? null,
            ], $result['status'] ?? 422);
        }

        $savedSubmission = null;
        $autoSave = $request->boolean('auto_save', false);
        $finalStudentName = trim((string) ($v['student_name'] ?? '')) ?: $result['student_name_detected'];

        if ($autoSave && $finalStudentName !== '') {
            $submission = SchoolExamSubmission::create([
                'school_id' => $user->school_id,
                'exam_id' => $exam->id,
                'student_id' => ! empty($v['student_id']) ? (int) $v['student_id'] : null,
                'student_name' => $finalStudentName,
                'classroom_name' => $v['classroom_name'] ?? null,
                'answers' => $result['answers'],
                'score' => $result['score'],
                'max_score' => $result['max_score'],
                'percentage' => $result['percentage'],
                'passed' => $result['passed'],
                'graded_by' => $user->id,
            ]);

            if ($exam->status !== ExamStatus::GRADED) {
                $exam->update(['status' => ExamStatus::GRADED]);
            }

            $savedSubmission = [
                'id' => $submission->id,
                'student_name' => $submission->student_name,
                'score' => (float) $submission->score,
                'max_score' => (float) $submission->max_score,
                'percentage' => $submission->percentage,
                'passed' => $submission->passed,
            ];
        }

        return response()->json([
            'message' => $savedSubmission
                ? "تم تصحيح الورقة بالذكاء الاصطناعي وحفظ النتيجة — الدرجة: {$result['score']} / {$result['max_score']} ({$result['percentage']}%)."
                : "تم تحليل ورقة الامتحان بالذكاء الاصطناعي — الدرجة المقترحة: {$result['score']} / {$result['max_score']} ({$result['percentage']}%). راجع الإجابات ثم اضغط حفظ.",
            'result' => [
                'student_name_detected' => $result['student_name_detected'],
                'confidence_note' => $result['confidence_note'],
                'answers' => $result['answers'],
                'breakdown' => $result['breakdown'],
                'score' => $result['score'],
                'max_score' => $result['max_score'],
                'percentage' => $result['percentage'],
                'passed' => $result['passed'],
                'key_source' => $result['key_source'],
                'provider_mode' => $result['provider_mode'],
                'model_used' => $result['model_used'],
            ],
            'submission' => $savedSubmission,
            'quota' => $result['quota'],
        ], $savedSubmission ? 201 : 200);
    }

    public function destroySubmission(Request $request, SchoolExamSubmission $submission): JsonResponse
    {
        if ($submission->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه النتيجة.');
        }

        $submission->delete();

        return response()->json(['message' => 'تم حذف نتيجة الطالب.']);
    }

    public function exportCsv(Request $request, SchoolSmartExam $exam): StreamedResponse
    {
        if ($exam->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتصدير نتائج هذا الاختبار.');
        }

        $rows = $exam->submissions()->latest('percentage')->get();

        return response()->streamDownload(function () use ($rows, $exam) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['رمز الاختبار', 'اسم الطالب', 'الفصل', 'الدرجة', 'الدرجة العظمى', 'النسبة (%)', 'الحالة']);

            foreach ($rows as $s) {
                fputcsv($out, [
                    $exam->exam_code,
                    $s->student_name,
                    $s->classroom_name ?? '',
                    $s->score,
                    $s->max_score,
                    $s->percentage,
                    $s->passed ? 'ناجح' : 'يحتاج خطة علاجية',
                ]);
            }

            fclose($out);
        }, "exam-results-{$exam->exam_code}.csv", [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
