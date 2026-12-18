<?php

namespace App\Http\Controllers\Student;

use App\Enums\QuduratTrack;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Principal\QuduratAcademyController;
use App\Http\Requests\Student\SubmitQuduratAttemptRequest;
use App\Models\QuduratAttempt;
use App\Models\QuduratQuestion;
use App\Models\SchoolDigitalResource;
use App\Models\SchoolExamSubmission;
use App\Models\Student;
use App\Models\StudentVolunteerHour;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class StudentPortalController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $user->school_id;
        $student = Student::where('school_id', $schoolId)
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id);
                if (! empty($user->national_id)) {
                    $q->orWhere('national_id', $user->national_id);
                }
            })
            ->first();

        $volunteerLogs = StudentVolunteerHour::where('school_id', $schoolId)
            ->where(function ($q) use ($student, $user) {
                if ($student) {
                    $q->where('student_id', $student->id)
                        ->orWhere('student_name', $student->name);
                } else {
                    $q->where('student_name', $user->name);
                }
            })
            ->latest('activity_date')
            ->get();

        $volunteerHours = (float) $volunteerLogs->sum('hours');

        $examSubmissions = SchoolExamSubmission::with('exam:id,title,subject_name,exam_date')
            ->where('school_id', $schoolId)
            ->where(function ($q) use ($student, $user) {
                if ($student) {
                    $q->where('student_id', $student->id)
                        ->orWhere('student_name', $student->name);
                } else {
                    $q->where('student_name', $user->name);
                }
            })
            ->latest('id')
            ->limit(20)
            ->get()
            ->map(fn (SchoolExamSubmission $s) => [
                'id' => $s->id,
                'exam_title' => $s->exam?->title ?? 'اختبار ذكي',
                'subject_name' => $s->exam?->subject_name ?? '',
                'score' => (float) $s->score,
                'max_score' => (float) $s->max_score,
                'percentage' => $s->percentage,
                'passed' => $s->passed,
            ]);

        $quduratAttempts = QuduratAttempt::where('school_id', $schoolId)
            ->where('user_id', $user->id)
            ->latest('id')
            ->limit(10)
            ->get()
            ->map(fn (QuduratAttempt $a) => [
                'id' => $a->id,
                'track' => $a->track->value,
                'track_label' => $a->track->label(),
                'total_questions' => $a->total_questions,
                'correct_answers' => $a->correct_answers,
                'score_percentage' => $a->score_percentage,
                'duration_seconds' => $a->duration_seconds,
                'completed_at' => $a->completed_at?->format('Y-m-d H:i'),
            ]);

        $libraryResources = SchoolDigitalResource::where('school_id', $schoolId)
            ->latest('id')
            ->limit(12)
            ->get()
            ->map(fn (SchoolDigitalResource $r) => [
                'id' => $r->id,
                'title' => $r->title,
                'resource_type_label' => $r->resource_type->label(),
                'subject_name' => $r->subject_name,
                'grade_name' => $r->grade_name ?? '',
                'file_url' => $r->file_path ? Storage::disk('public')->url($r->file_path) : null,
                'external_url' => $r->external_url ?? '',
            ]);

        return Inertia::render('Student/Dashboard', [
            'schoolName' => $user->school?->name ?? '',
            'profile' => [
                'name' => $student?->name ?? $user->name,
                'national_id' => $user->national_id ?? $student?->national_id ?? '',
                'grade' => $student?->grade ?? '',
                'classroom' => $student?->classroom ?? '',
                'academic_year' => $student?->academic_year ?? '',
            ],
            'stats' => [
                'volunteer_hours' => $volunteerHours,
                'volunteer_target' => 40,
                'volunteer_pct' => min(100, (int) round(($volunteerHours / 40) * 100)),
                'exams_count' => $examSubmissions->count(),
                'exams_avg' => $examSubmissions->count() > 0 ? (int) round($examSubmissions->avg('percentage')) : 0,
                'qudurat_attempts' => $quduratAttempts->count(),
                'qudurat_avg' => $quduratAttempts->count() > 0 ? (int) round($quduratAttempts->avg('score_percentage')) : 0,
            ],
            'volunteerLogs' => $volunteerLogs->map(fn (StudentVolunteerHour $v) => [
                'id' => $v->id,
                'activity_title' => $v->activity_title,
                'organization' => $v->organization ?? '',
                'hours' => (float) $v->hours,
                'activity_date' => $v->activity_date?->toDateString(),
            ]),
            'examSubmissions' => $examSubmissions,
            'quduratAttempts' => $quduratAttempts,
            'libraryResources' => $libraryResources,
        ]);
    }

    public function qudurat(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Student/QuduratAcademy', [
            'schoolName' => $user->school?->name ?? '',
            'studentName' => $user->name,
            'tracks' => collect(QuduratTrack::cases())->map(fn (QuduratTrack $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'recentAttempts' => QuduratAttempt::where('school_id', $user->school_id)
                ->where('user_id', $user->id)
                ->latest('id')
                ->limit(15)
                ->get()
                ->map(fn (QuduratAttempt $a) => [
                    'id' => $a->id,
                    'track_label' => $a->track->label(),
                    'total_questions' => $a->total_questions,
                    'correct_answers' => $a->correct_answers,
                    'score_percentage' => $a->score_percentage,
                    'duration_seconds' => $a->duration_seconds,
                    'completed_at' => $a->completed_at?->format('Y-m-d H:i'),
                ]),
        ]);
    }

    public function questions(Request $request): JsonResponse
    {
        $user = $request->user();
        $track = QuduratTrack::tryFrom((string) $request->input('track', QuduratTrack::QUANTITATIVE->value))
            ?? QuduratTrack::QUANTITATIVE;

        // Ensure starter bank is available if school has no questions yet
        if (! QuduratQuestion::where('school_id', $user->school_id)->exists()) {
            QuduratAcademyController::seedStarterQuestions($user->school_id);
        }

        $questions = QuduratQuestion::where('school_id', $user->school_id)
            ->where('track', $track->value)
            ->inRandomOrder()
            ->limit(15)
            ->get()
            ->map(fn (QuduratQuestion $q) => [
                'id' => $q->id,
                'track' => $q->track->value,
                'difficulty' => $q->difficulty->value,
                'difficulty_label' => $q->difficulty->label(),
                'question_text' => $q->question_text,
                'options' => $q->options,
            ]);

        return response()->json([
            'track' => $track->value,
            'track_label' => $track->label(),
            'questions' => $questions,
        ]);
    }

    public function submitAttempt(SubmitQuduratAttemptRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $questionIds = collect($v['answers'])->pluck('question_id')->unique()->all();
        $questions = QuduratQuestion::where('school_id', $user->school_id)
            ->whereIn('id', $questionIds)
            ->get()
            ->keyBy('id');

        $correct = 0;
        $total = 0;
        $feedback = [];

        foreach ($v['answers'] as $ans) {
            $q = $questions->get($ans['question_id']);
            if (! $q) {
                continue;
            }
            $total++;
            $isCorrect = (int) $ans['selected_index'] === (int) $q->correct_index;
            if ($isCorrect) {
                $correct++;
            }
            $feedback[] = [
                'question_id' => $q->id,
                'question_text' => $q->question_text,
                'selected_index' => (int) $ans['selected_index'],
                'correct_index' => (int) $q->correct_index,
                'correct_option' => $q->options[$q->correct_index] ?? '',
                'is_correct' => $isCorrect,
                'explanation' => $q->explanation ?? '',
            ];
        }

        $percentage = $total > 0 ? (int) round(($correct / $total) * 100) : 0;
        $student = Student::where('school_id', $user->school_id)->where('user_id', $user->id)->first();

        $attempt = QuduratAttempt::create([
            'school_id' => $user->school_id,
            'student_id' => $student?->id,
            'user_id' => $user->id,
            'track' => $v['track'],
            'total_questions' => $total,
            'correct_answers' => $correct,
            'score_percentage' => $percentage,
            'duration_seconds' => (int) ($v['duration_seconds'] ?? 0),
            'answers' => $v['answers'],
            'completed_at' => now(),
        ]);

        return response()->json([
            'message' => "تم تصحيح الاختبار التجريبي بنجاح! نتيجتك: {$percentage}% ({$correct}/{$total}).",
            'attempt' => [
                'id' => $attempt->id,
                'total_questions' => $total,
                'correct_answers' => $correct,
                'score_percentage' => $percentage,
            ],
            'feedback' => $feedback,
        ], 201);
    }
}
