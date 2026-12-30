<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AwardAppealStatus;
use App\Enums\AwardCompetitionTrack;
use App\Enums\AwardSubmissionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Awards\StoreAwardAppealRequest;
use App\Http\Requests\Awards\StoreAwardSubmissionRequest;
use App\Models\AwardAppeal;
use App\Models\AwardSubmission;
use App\Services\BlindJudgingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NationalExcellenceController extends Controller
{
    /**
     * Official 18 National Excellence Judging & Governance Forms (MID-J01 .. MID-J18).
     *
     * @return list<array{code: string, title: string}>
     */
    public static function officialForms(): array
    {
        return [
            ['code' => 'MID-J01', 'title' => 'استمارة الترشح والتسجيل الرسمية في البرنامج الوطني'],
            ['code' => 'MID-J02', 'title' => 'إقرار الأصالة وعدم الانتحال العلمي والتربوي'],
            ['code' => 'MID-J03', 'title' => 'بطاقة الفرز الأولي واكتمال الشواهد'],
            ['code' => 'MID-J04', 'title' => 'نموذج التشفير السري وتوليد رمز التحكيم (Blind Code)'],
            ['code' => 'MID-J05', 'title' => 'استمارة التحكيم السري الموحدة واحتساب الدرجات'],
            ['code' => 'MID-J06', 'title' => 'إقرار الإفصاح وعدم تضارب المصالح للمحكم'],
            ['code' => 'MID-J07', 'title' => 'محضر رصد اختلاف المحكمين (قاعدة 15 نقطة)'],
            ['code' => 'MID-J08', 'title' => 'استمارة المحكم المرجّح الثالث'],
            ['code' => 'MID-J09', 'title' => 'كشف الترتيب الأولي للمرشحين حسب المسار'],
            ['code' => 'MID-J10', 'title' => 'إشعار نتيجة التحكيم والتغذية الراجعة التطويرية'],
            ['code' => 'MID-J11', 'title' => 'نموذج الاعتراض الإلكتروني على نتيجة التحكيم'],
            ['code' => 'MID-J12', 'title' => 'محضر لجنة البت في الاعتراضات'],
            ['code' => 'MID-J13', 'title' => 'بطاقة الزيارة الميدانية للتحقق من الشواهد'],
            ['code' => 'MID-J14', 'title' => 'قرار اعتماد النتائج النهائية (MID-AWD-001)'],
            ['code' => 'MID-J15', 'title' => 'سجل تكريم الفائزين وإصدار الشهادات والأوسمة'],
            ['code' => 'MID-J16', 'title' => 'تقرير الأثر والتغذية الراجعة للبرنامج'],
            ['code' => 'MID-J17', 'title' => 'محضر أرشفة ملفات الدورة التحكيمية'],
            ['code' => 'MID-J18', 'title' => 'ميثاق السرية والحوكمة للجنة التحكيم الوطنية'],
        ];
    }

    public function index(Request $request): Response
    {
        $school = $request->user()->school;

        $submissions = AwardSubmission::query()
            ->withCount(['evaluations', 'appeals'])
            ->where('school_id', $school->id)
            ->latest('id')
            ->get()
            ->map(fn (AwardSubmission $s) => [
                'id' => $s->id,
                'blind_code' => $s->blind_code,
                'track' => $s->track->value,
                'track_label' => $s->track->label(),
                'applicant_name' => $s->applicant_name,
                'title' => $s->title,
                'summary' => $s->summary,
                'status' => $s->status->value,
                'status_label' => $s->status->label(),
                'final_score' => $s->final_score,
                'discrepancy_delta' => $s->discrepancy_delta,
                'approval_decision_code' => $s->approval_decision_code,
                'evaluations_count' => $s->evaluations_count,
                'appeals_count' => $s->appeals_count,
                'created_at' => $s->created_at?->toDateString(),
            ])
            ->values()
            ->all();

        return Inertia::render('Principal/NationalExcellence', [
            'schoolName' => $school?->name ?? '',
            'tracks' => AwardCompetitionTrack::options(),
            'officialForms' => self::officialForms(),
            'submissions' => $submissions,
        ]);
    }

    public function store(StoreAwardSubmissionRequest $request, BlindJudgingService $service): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $submission = AwardSubmission::create([
            'school_id' => $user->school_id,
            'submitted_by' => $user->id,
            'academic_year' => '1447-1448',
            'track' => $v['track'],
            'blind_code' => $service->generateBlindCode(),
            'applicant_name' => trim($v['applicant_name']),
            'title' => trim($v['title']),
            'summary' => trim($v['summary']),
            'evidence_links' => $v['evidence_links'] ?? [],
            'status' => AwardSubmissionStatus::SUBMITTED,
        ]);

        return response()->json([
            'message' => "تم تسجيل المشاركة بنجاح وتوليد رمز التشفير السري ({$submission->blind_code}).",
            'submission' => [
                'id' => $submission->id,
                'blind_code' => $submission->blind_code,
                'track' => $submission->track->value,
                'track_label' => $submission->track->label(),
                'applicant_name' => $submission->applicant_name,
                'title' => $submission->title,
                'summary' => $submission->summary,
                'status' => $submission->status->value,
                'status_label' => $submission->status->label(),
            ],
        ], 201);
    }

    public function appeal(StoreAwardAppealRequest $request, AwardSubmission $submission): JsonResponse
    {
        if ($submission->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();

        $appeal = AwardAppeal::create([
            'submission_id' => $submission->id,
            'submitted_by' => $request->user()->id,
            'form_code' => 'MID-J11',
            'reason' => trim($v['reason']),
            'status' => AwardAppealStatus::SUBMITTED,
        ]);

        $submission->update(['status' => AwardSubmissionStatus::APPEALED]);

        return response()->json([
            'message' => 'تم رفع نموذج الاعتراض الإلكتروني (MID-J11) بنجاح.',
            'appeal' => [
                'id' => $appeal->id,
                'form_code' => $appeal->form_code,
                'status' => $appeal->status->value,
            ],
        ], 201);
    }
}
