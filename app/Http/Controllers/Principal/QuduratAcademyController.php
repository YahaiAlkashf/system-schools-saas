<?php

namespace App\Http\Controllers\Principal;

use App\Enums\QuduratDifficulty;
use App\Enums\QuduratTrack;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreQuduratQuestionRequest;
use App\Models\QuduratAttempt;
use App\Models\QuduratQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QuduratAcademyController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/QuduratAcademy', [
            'schoolName' => $request->user()->school?->name ?? '',
            'tracks' => collect(QuduratTrack::cases())->map(fn (QuduratTrack $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'difficulties' => collect(QuduratDifficulty::cases())->map(fn (QuduratDifficulty $d) => [
                'value' => $d->value,
                'label' => $d->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $questionsQuery = QuduratQuestion::where('school_id', $schoolId);
        if ($track = QuduratTrack::tryFrom((string) $request->input('track', ''))) {
            $questionsQuery->where('track', $track->value);
        }

        $questions = $questionsQuery->latest('id')->get()->map(fn (QuduratQuestion $q) => [
            'id' => $q->id,
            'track' => $q->track->value,
            'track_label' => $q->track->label(),
            'difficulty' => $q->difficulty->value,
            'difficulty_label' => $q->difficulty->label(),
            'question_text' => $q->question_text,
            'options' => $q->options,
            'correct_index' => $q->correct_index,
            'explanation' => $q->explanation ?? '',
        ]);

        $attempts = QuduratAttempt::with('user:id,name,national_id')
            ->where('school_id', $schoolId)
            ->latest('id')
            ->limit(50)
            ->get();

        $avgScore = $attempts->count() > 0 ? (int) round($attempts->avg('score_percentage')) : 0;

        $leaderboard = $attempts
            ->groupBy('user_id')
            ->map(function ($group) {
                $first = $group->first();

                return [
                    'student_name' => $first->user?->name ?? 'طالب',
                    'national_id' => $first->user?->national_id ?? '',
                    'attempts_count' => $group->count(),
                    'best_score' => (int) $group->max('score_percentage'),
                    'avg_score' => (int) round($group->avg('score_percentage')),
                ];
            })
            ->sortByDesc('avg_score')
            ->values()
            ->take(10);

        return response()->json([
            'stats' => [
                'total_questions' => QuduratQuestion::where('school_id', $schoolId)->count(),
                'total_attempts' => QuduratAttempt::where('school_id', $schoolId)->count(),
                'avg_readiness' => $avgScore,
                'active_students' => QuduratAttempt::where('school_id', $schoolId)->distinct('user_id')->count('user_id'),
            ],
            'questions' => $questions,
            'leaderboard' => $leaderboard,
        ]);
    }

    public function storeQuestion(StoreQuduratQuestionRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $q = QuduratQuestion::create([
            'school_id' => $user->school_id,
            'track' => $v['track'],
            'difficulty' => $v['difficulty'],
            'question_text' => trim($v['question_text']),
            'options' => array_map('trim', $v['options']),
            'correct_index' => $v['correct_index'],
            'explanation' => isset($v['explanation']) ? trim((string) $v['explanation']) : null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إضافة السؤال إلى بنك أكاديمية القدرات والتحصيلي بنجاح.',
            'question' => ['id' => $q->id],
        ], 201);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $created = self::seedStarterQuestions($user->school_id, $user->id);

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل {$created} سؤال تدريبي معياري (قدرات وتحصيلي) بنجاح."
                : 'الأسئلة التدريبية المعيارية محمّلة مسبقاً في بنك المدرسة.',
            'created' => $created,
        ]);
    }

    public function destroyQuestion(Request $request, QuduratQuestion $question): JsonResponse
    {
        if ($question->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $question->delete();

        return response()->json(['message' => 'تم حذف السؤال من بنك الأكاديمية.']);
    }

    /**
     * Reusable starter Saudi Qudurat & Tahsili question bank for a school.
     */
    public static function seedStarterQuestions(int $schoolId, ?int $createdBy = null): int
    {
        $starter = [
            [
                'track' => QuduratTrack::QUANTITATIVE,
                'difficulty' => QuduratDifficulty::EASY,
                'question_text' => 'إذا كان 25% من عدد يساوي 40، فما هو ذلك العدد؟',
                'options' => ['120', '140', '160', '200'],
                'correct_index' => 2,
                'explanation' => 'ربع العدد يساوي 40، إذن العدد الكامل = 40 × 4 = 160.',
            ],
            [
                'track' => QuduratTrack::QUANTITATIVE,
                'difficulty' => QuduratDifficulty::MEDIUM,
                'question_text' => 'سيارة تسير بسرعة 80 كم/ساعة، كم المسافة التي تقطعها في ساعتين ونصف؟',
                'options' => ['160 كم', '180 كم', '200 كم', '220 كم'],
                'correct_index' => 2,
                'explanation' => 'المسافة = السرعة × الزمن = 80 × 2.5 = 200 كم.',
            ],
            [
                'track' => QuduratTrack::QUANTITATIVE,
                'difficulty' => QuduratDifficulty::HARD,
                'question_text' => 'متوسط أربعة أعداد يساوي 15، فإذا أضفنا عدداً خامساً أصبح المتوسط 17، فما قيمة العدد الخامس؟',
                'options' => ['21', '23', '25', '27'],
                'correct_index' => 2,
                'explanation' => 'مجموع الأربعة = 60، ومجموع الخمسة = 85، إذن العدد الخامس = 85 - 60 = 25.',
            ],
            [
                'track' => QuduratTrack::VERBAL,
                'difficulty' => QuduratDifficulty::EASY,
                'question_text' => 'التناظر اللفظي — (سيف : غمد) مثل:',
                'options' => ['قلم : حبر', 'خنجر : جراب', 'كتاب : قراءة', 'نار : رماد'],
                'correct_index' => 1,
                'explanation' => 'العلاقة مكانية (احتواء): السيف يُحفظ في الغمد، والخنجر يُحفظ في الجراب.',
            ],
            [
                'track' => QuduratTrack::VERBAL,
                'difficulty' => QuduratDifficulty::MEDIUM,
                'question_text' => 'إكمال الجمل — القراءة ...... العقل كما ...... الرياضة الجسم.',
                'options' => ['تُضعف / تقوّي', 'تُغذّي / تقوّي', 'تُهمل / تبني', 'تُتعب / تنشّط'],
                'correct_index' => 1,
                'explanation' => 'المعنى الصحيح المتوازن هو أن القراءة تُغذّي العقل كما تقوّي الرياضة الجسم.',
            ],
            [
                'track' => QuduratTrack::VERBAL,
                'difficulty' => QuduratDifficulty::HARD,
                'question_text' => 'الخطأ السياقي — «من تواضع للناس رفعه الله، ومن تكبّر عليهم أحبّوه واحترموه». الكلمة المخالفة للسياق هي:',
                'options' => ['تواضع', 'رفعه', 'تكبّر', 'أحبّوه'],
                'correct_index' => 3,
                'explanation' => 'المتكبّر لا يُحبه الناس بل ينفرون منه، فكلمة «أحبّوه» مخالفة للسياق.',
            ],
            [
                'track' => QuduratTrack::TAHSILI_MATH,
                'difficulty' => QuduratDifficulty::MEDIUM,
                'question_text' => 'ما قيمة المشتقة الأولى للدالة f(x) = 3x² + 5x - 2؟',
                'options' => ['6x + 5', '3x + 5', '6x - 2', 'x² + 5'],
                'correct_index' => 0,
                'explanation' => 'مشتقة 3x² هي 6x، ومشتقة 5x هي 5، ومشتقة الثابت صفر.',
            ],
            [
                'track' => QuduratTrack::TAHSILI_PHYSICS,
                'difficulty' => QuduratDifficulty::EASY,
                'question_text' => 'وحدة قياس القوة في النظام الدولي للوحدات (SI) هي:',
                'options' => ['الجول', 'الواط', 'النيوتن', 'الباسكال'],
                'correct_index' => 2,
                'explanation' => 'القوة تُقاس بالنيوتن (N = kg·m/s²).',
            ],
            [
                'track' => QuduratTrack::TAHSILI_CHEMISTRY,
                'difficulty' => QuduratDifficulty::EASY,
                'question_text' => 'الرقم الهيدروجيني (pH) للمحلول المتعادل عند درجة حرارة 25°C يساوي:',
                'options' => ['0', '5', '7', '14'],
                'correct_index' => 2,
                'explanation' => 'المحاليل المتعادلة يكون رقمها الهيدروجيني pH = 7.',
            ],
            [
                'track' => QuduratTrack::TAHSILI_BIOLOGY,
                'difficulty' => QuduratDifficulty::EASY,
                'question_text' => 'أي العضيات التالية يُعدّ مركز إنتاج الطاقة (ATP) في الخلية الحقيقية النواة؟',
                'options' => ['الرايبوسوم', 'الميتوكوندريا', 'جهاز جولجي', 'الفجوة'],
                'correct_index' => 1,
                'explanation' => 'الميتوكوندريا هي مصنع الطاقة في الخلية حيث يتم التنفس الخلوي لإنتاج ATP.',
            ],
        ];

        $created = 0;
        foreach ($starter as $item) {
            $exists = QuduratQuestion::where('school_id', $schoolId)
                ->where('question_text', $item['question_text'])
                ->exists();
            if (! $exists) {
                QuduratQuestion::create([
                    'school_id' => $schoolId,
                    'track' => $item['track'],
                    'difficulty' => $item['difficulty'],
                    'question_text' => $item['question_text'],
                    'options' => $item['options'],
                    'correct_index' => $item['correct_index'],
                    'explanation' => $item['explanation'],
                    'created_by' => $createdBy,
                ]);
                $created++;
            }
        }

        return $created;
    }
}
