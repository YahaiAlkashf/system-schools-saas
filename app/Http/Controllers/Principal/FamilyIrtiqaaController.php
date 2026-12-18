<?php

namespace App\Http\Controllers\Principal;

use App\Enums\WhatsAppMessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreIrtiqaaCardRequest;
use App\Models\IrtiqaaProgressCard;
use App\Models\Student;
use App\Services\GowaWhatsAppService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FamilyIrtiqaaController extends Controller
{
    public function __construct(private readonly GowaWhatsAppService $gowa) {}

    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $students = Student::where('school_id', $schoolId)
            ->orderBy('name')
            ->limit(200)
            ->get(['id', 'name', 'grade', 'classroom', 'parent_phone']);

        return Inertia::render('Principal/FamilyIrtiqaa', [
            'schoolName' => $request->user()->school?->name ?? '',
            'students' => $students,
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $rows = IrtiqaaProgressCard::where('school_id', $request->user()->school_id)
            ->latest('id')
            ->get()
            ->map(fn (IrtiqaaProgressCard $c) => [
                'id' => $c->id,
                'student_name' => $c->student_name,
                'classroom_name' => $c->classroom_name ?? '',
                'parent_phone' => $c->parent_phone ?? '',
                'period_label' => $c->period_label,
                'academic_rating' => $c->academic_rating,
                'behavior_rating' => $c->behavior_rating,
                'attendance_rating' => $c->attendance_rating,
                'strengths' => $c->strengths ?? '',
                'improvement_areas' => $c->improvement_areas ?? '',
                'family_advice' => $c->family_advice ?? '',
                'share_url' => url("/irtiqaa/card/{$c->share_token}"),
                'whatsapp_sent_at' => $c->whatsapp_sent_at?->format('Y-m-d H:i'),
                'created_at' => $c->created_at?->toDateString(),
            ]);

        return response()->json([
            'cards' => $rows,
            'stats' => [
                'total_cards' => $rows->count(),
                'sent_whatsapp' => $rows->whereNotNull('whatsapp_sent_at')->count(),
                'avg_academic' => $rows->count() > 0 ? round($rows->avg('academic_rating'), 1) : 0,
            ],
        ]);
    }

    public function store(StoreIrtiqaaCardRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $advice = trim((string) ($v['family_advice'] ?? ''));
        if ($advice === '') {
            $advice = $this->buildSmartParentAdvice(
                $v['student_name'],
                (int) $v['academic_rating'],
                (int) $v['behavior_rating'],
                (int) $v['attendance_rating'],
                $v['improvement_areas'] ?? ''
            );
        }

        $card = IrtiqaaProgressCard::create([
            'school_id' => $user->school_id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'parent_phone' => $v['parent_phone'] ?? null,
            'period_label' => trim($v['period_label']),
            'academic_rating' => $v['academic_rating'],
            'behavior_rating' => $v['behavior_rating'],
            'attendance_rating' => $v['attendance_rating'],
            'strengths' => $v['strengths'] ?? null,
            'improvement_areas' => $v['improvement_areas'] ?? null,
            'family_advice' => $advice,
            'share_token' => Str::random(32),
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إصدار بطاقة التقدم الأسري (ارتقاء) وتوليد التوصية التربوية بنجاح.',
            'card' => [
                'id' => $card->id,
                'share_token' => $card->share_token,
                'share_url' => url("/irtiqaa/card/{$card->share_token}"),
            ],
        ], 201);
    }

    public function sendWhatsApp(Request $request, IrtiqaaProgressCard $card): JsonResponse
    {
        if ($card->school_id !== $request->user()->school_id) {
            abort(403);
        }
        if (empty($card->parent_phone)) {
            return response()->json(['message' => 'لا يوجد رقم جوال لولي الأمر مسجل في هذه البطاقة.'], 422);
        }

        $school = $request->user()->school;
        $url = url("/irtiqaa/card/{$card->share_token}");
        $body = "السلام عليكم ولي أمر الطالب ({$card->student_name})،\nتهديكم {$school->name} بطاقة التقدم الأسري «ارتقاء» ({$card->period_label}):\n• التحصيل: {$card->academic_rating}/5 | السلوك: {$card->behavior_rating}/5 | الانضباط: {$card->attendance_rating}/5\nيمكنكم الاطلاع على البطاقة الكاملة والنصيحة التربوية عبر الرابط:\n{$url}";

        $this->gowa->sendText(
            $school,
            $card->parent_phone,
            $body,
            WhatsAppMessageType::GENERAL,
            $card->student_name,
            $request->user()->id
        );

        $card->update(['whatsapp_sent_at' => now()]);

        return response()->json([
            'message' => 'تم إرسال بطاقة التقدم (ارتقاء) لولي الأمر عبر واتساب المدرسة بنجاح.',
            'whatsapp_sent_at' => $card->fresh()->whatsapp_sent_at?->format('Y-m-d H:i'),
        ]);
    }

    public function destroy(Request $request, IrtiqaaProgressCard $card): JsonResponse
    {
        if ($card->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $card->delete();

        return response()->json(['message' => 'تم حذف بطاقة التقدم.']);
    }

    /**
     * Public parent-facing Irtiqaa progress card (no auth required).
     */
    public function showPublicCard(string $token): Response
    {
        $card = IrtiqaaProgressCard::with('school:id,name,city,stage')
            ->where('share_token', $token)
            ->firstOrFail();

        return Inertia::render('Public/IrtiqaaPublicCard', [
            'card' => [
                'school_name' => $card->school?->name ?? 'المدرسة',
                'school_city' => $card->school?->city ?? '',
                'student_name' => $card->student_name,
                'classroom_name' => $card->classroom_name ?? '',
                'period_label' => $card->period_label,
                'academic_rating' => $card->academic_rating,
                'behavior_rating' => $card->behavior_rating,
                'attendance_rating' => $card->attendance_rating,
                'strengths' => $card->strengths ?? '',
                'improvement_areas' => $card->improvement_areas ?? '',
                'family_advice' => $card->family_advice ?? '',
                'issued_at' => $card->created_at?->format('Y-m-d'),
            ],
        ]);
    }

    private function buildSmartParentAdvice(
        string $studentName,
        int $academic,
        int $behavior,
        int $attendance,
        string $improvement
    ): string {
        $tips = [];
        if ($academic >= 4) {
            $tips[] = "تعزيز تفوق {$studentName} بالثناء المحدد على جهده الدراسي وتشجيعه على أنشطة إثرائية.";
        } else {
            $tips[] = "تخصيص 30 دقيقة يومياً للمراجعة الهادئة في المنزل وتقسيم الواجبات إلى مهام صغيرة قابلة للإنجاز.";
        }
        if ($attendance < 4) {
            $tips[] = 'تنظيم روتين النوم المبكر لضمان الحضور الصباحي المنتظم والنشاط الذهني.';
        }
        if ($behavior >= 4) {
            $tips[] = 'الإشادة بسلوكه الإيجابي واحترامه لقواعد المدرسة لتعزيز الثقة والمسؤولية الذاتية.';
        } else {
            $tips[] = 'الحوار الأسري الدافئ حول مهارات ضبط الانفعال والتعاون مع الزملاء والمعلمين.';
        }
        if (trim($improvement) !== '') {
            $tips[] = "متابعة جانب التطوير المرصود ({$improvement}) بالتنسيق المستمر مع معلم المادة والمرشد الطلابي.";
        }

        return implode("\n", $tips);
    }
}
