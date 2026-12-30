<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ComplianceCadence;
use App\Enums\ComplianceSlaStatus;
use App\Enums\EtecDomain;
use App\Enums\EtecMaturityLevel;
use App\Enums\ImprovementActionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SimulateVisitRequest;
use App\Http\Requests\Principal\StoreEtecEvidenceRequest;
use App\Http\Requests\Principal\StoreEtecIndicatorRequest;
use App\Http\Requests\Principal\StoreImprovementActionRequest;
use App\Http\Requests\Principal\UpdateComplianceSlaRequest;
use App\Http\Requests\Principal\UpdateEtecIndicatorRequest;
use App\Http\Requests\Principal\UpdateImprovementActionRequest;
use App\Models\SchoolEtecEvidence;
use App\Models\SchoolEtecIndicator;
use App\Models\SchoolImprovementAction;
use App\Services\ComplianceVisitSimulatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolExcellenceController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/SchoolExcellence', [
            'schoolName' => $request->user()->school?->name ?? '',
            'domains' => collect(EtecDomain::cases())->map(fn (EtecDomain $d) => [
                'value' => $d->value,
                'label' => $d->label(),
            ])->values(),
            'maturityLevels' => collect(EtecMaturityLevel::cases())->map(fn (EtecMaturityLevel $m) => [
                'value' => $m->value,
                'label' => $m->label(),
                'default_score' => $m->defaultScore(),
            ])->values(),
            'actionStatuses' => collect(ImprovementActionStatus::cases())->map(fn (ImprovementActionStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $year = trim((string) $request->input('academic_year', '1447-1448')) ?: '1447-1448';

        $allIndicators = SchoolEtecIndicator::withCount('evidences')
            ->where('school_id', $schoolId)
            ->where('academic_year', $year)
            ->orderBy('code')
            ->get();

        $domainScores = collect(EtecDomain::cases())->map(function (EtecDomain $domain) use ($allIndicators) {
            $items = $allIndicators->where('domain', $domain);
            $avgScore = $items->count() > 0 ? (int) round($items->avg('score_pct')) : 0;
            $avgTarget = $items->count() > 0 ? (int) round($items->avg('target_pct')) : 90;

            return [
                'domain' => $domain->value,
                'label' => $domain->label(),
                'indicators_count' => $items->count(),
                'evidences_count' => (int) $items->sum('evidences_count'),
                'avg_score' => $avgScore,
                'avg_target' => $avgTarget,
                'maturity_band' => $this->bandFromScore($avgScore),
            ];
        })->values();

        $overallScore = $allIndicators->count() > 0 ? (int) round($allIndicators->avg('score_pct')) : 0;

        $filteredIndicators = $allIndicators;
        if ($domainFilter = EtecDomain::tryFrom((string) $request->input('domain', ''))) {
            $filteredIndicators = $filteredIndicators->where('domain', $domainFilter)->values();
        }

        $indicators = $filteredIndicators->map(fn (SchoolEtecIndicator $ind) => [
            'id' => $ind->id,
            'domain' => $ind->domain->value,
            'domain_label' => $ind->domain->label(),
            'code' => $ind->code,
            'title' => $ind->title,
            'description' => $ind->description ?? '',
            'maturity_level' => $ind->maturity_level->value,
            'maturity_label' => $ind->maturity_level->label(),
            'score_pct' => $ind->score_pct,
            'target_pct' => $ind->target_pct,
            'owner_name' => $ind->owner_name ?? '',
            'notes' => $ind->notes ?? '',
            'evidences_count' => $ind->evidences_count ?? 0,
        ])->values();

        $evidences = SchoolEtecEvidence::with('indicator:id,code,title,domain')
            ->where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (SchoolEtecEvidence $e) => [
                'id' => $e->id,
                'indicator_id' => $e->indicator_id,
                'indicator_code' => $e->indicator?->code ?? '',
                'indicator_title' => $e->indicator?->title ?? '',
                'domain_label' => $e->indicator?->domain?->label() ?? '',
                'title' => $e->title,
                'description' => $e->description ?? '',
                'evidence_date' => $e->evidence_date?->toDateString(),
                'file_url' => $e->file_path
                    ? route('principal.excellence.evidences.file', ['evidence' => $e->id])
                    : null,
                'external_url' => $e->external_url ?? '',
            ]);

        $actions = SchoolImprovementAction::with('indicator:id,code,title')
            ->where('school_id', $schoolId)
            ->where('academic_year', $year)
            ->latest('id')
            ->get()
            ->map(fn (SchoolImprovementAction $a) => [
                'id' => $a->id,
                'indicator_id' => $a->indicator_id,
                'indicator_code' => $a->indicator?->code ?? '',
                'domain' => $a->domain->value,
                'domain_label' => $a->domain->label(),
                'action_title' => $a->action_title,
                'gap_description' => $a->gap_description ?? '',
                'responsible_name' => $a->responsible_name ?? '',
                'due_date' => $a->due_date?->toDateString(),
                'status' => $a->status->value,
                'status_label' => $a->status->label(),
                'progress_pct' => $a->progress_pct,
                'kpi_target' => $a->kpi_target ?? '',
            ]);

        return response()->json([
            'academic_year' => $year,
            'summary' => [
                'overall_score' => $overallScore,
                'overall_band' => $this->bandFromScore($overallScore),
                'total_indicators' => $allIndicators->count(),
                'total_evidences' => $evidences->count(),
                'total_actions' => $actions->count(),
                'completed_actions' => $actions->where('status', ImprovementActionStatus::COMPLETED->value)->count(),
            ],
            'domain_scores' => $domainScores,
            'indicators' => $indicators,
            'evidences' => $evidences,
            'actions' => $actions,
        ]);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $year = trim((string) $request->input('academic_year', '1447-1448')) ?: '1447-1448';

        $defaults = [
            // المجال 1: الإدارة المدرسية (13 مؤشراً)
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-1-1-1', 'تضع المدرسة خطة تشغيلية واضحة ومكتملة العناصر وفق أهداف محددة', EtecMaturityLevel::PROGRESSING, 84, 'مدير المدرسة'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-1-1-2', 'تتابع المدرسة تنفيذ خطتها التشغيلية وتقوّمها بصفة دورية', EtecMaturityLevel::PROGRESSING, 82, 'مدير المدرسة'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-1', 'تلتزم المدرسة بقيم المهنة وأخلاقياتها وتعزّز الانتماء الوطني', EtecMaturityLevel::EXCELLING, 92, 'مدير المدرسة'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-2', 'تفعّل المدرسة المجالس واللجان المدرسية وتوثّق قراراتها وتتابعها', EtecMaturityLevel::PROGRESSING, 85, 'وكيل المدرسة'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-3', 'توفّر المدرسة مناخاً آمناً للتعلم والنمو النفسي والاجتماعي', EtecMaturityLevel::PROGRESSING, 86, 'الموجه الطلابي'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-4', 'تنشر المدرسة قواعد السلوك والمواظبة وتتابع تطبيقها بعدالة', EtecMaturityLevel::PROGRESSING, 84, 'وكيل شؤون الطلاب'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-5', 'توفّر المدرسة برامج وأنشطة تربوية داعمة للانضباط المدرسي', EtecMaturityLevel::PROGRESSING, 80, 'رائد النشاط'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-2-1-6', 'توظّف المدرسة الموارد المالية والميزانية التشغيلية بكفاءة وشفافية', EtecMaturityLevel::PROGRESSING, 83, 'لجنة الصندوق المدرسي'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-3-1-1', 'تدعم المدرسة التطوير المهني لمنسوبيها وفق نتائج تقويم الأداء', EtecMaturityLevel::STARTING, 72, 'وكيل الشؤون التعليمية'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-3-1-2', 'تفعّل المدرسة مجتمعات التعلم المهنية وتبادل الخبرات بين المعلمين', EtecMaturityLevel::STARTING, 70, 'وكيل الشؤون التعليمية'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-3-1-3', 'تطبّق المدرسة التقويم الذاتي المؤسسي وتبني خطة التحسين بناءً عليه', EtecMaturityLevel::PROGRESSING, 85, 'لجنة التميز'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-4-1-1', 'تعزّز المدرسة الشراكة الإيجابية مع الأسرة وتشاركها تقارير التقدم', EtecMaturityLevel::PROGRESSING, 81, 'منسق الشراكة'],
            [EtecDomain::SCHOOL_ADMINISTRATION, '1-4-1-2', 'تفعل المدرسة الشراكات المجتمعية والمبادرات التطوعية لدعم التعلم', EtecMaturityLevel::PROGRESSING, 79, 'رائد النشاط'],
            // المجال 2: التعليم والتعلم (13 مؤشراً)
            [EtecDomain::TEACHING_LEARNING, '2-1-1-1', 'توفّر المدرسة فرصاً متكافئة للتعلم تلبي احتياجات جميع المتعلمين', EtecMaturityLevel::PROGRESSING, 80, 'وكيل الشؤون التعليمية'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-2', 'يدعم المعلمون تنفيذ المناهج والخطط الفصلية وفق التوزيع الزمني', EtecMaturityLevel::PROGRESSING, 84, 'وكيل الشؤون التعليمية'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-3', 'ينوّع المعلمون في استراتيجيات التدريس الحديثة والتعلم النشط', EtecMaturityLevel::PROGRESSING, 78, 'المعلمون'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-4', 'يفعّل المعلمون مهارات التفكير العليا وحل المشكلات والإبداع', EtecMaturityLevel::STARTING, 69, 'المعلمون'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-5', 'يربط المعلمون التعلم بالحياة اليومية ورؤية المملكة 2030', EtecMaturityLevel::PROGRESSING, 81, 'المعلمون'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-6', 'تنمّي المدرسة المهارات القرائية والعددية الأساسية لدى المتعلمين', EtecMaturityLevel::STARTING, 72, 'لجنة التحصيل'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-7', 'تنمّي المدرسة مهارات البحث العلمي والتعلم الذاتي والتقني', EtecMaturityLevel::STARTING, 71, 'أمين مصادر التعلم'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-8', 'توظّف المدرسة التقنية الرقمية ومنصة مدرستي والمعامل في التدريس', EtecMaturityLevel::STARTING, 73, 'أمين مصادر التعلم'],
            [EtecDomain::TEACHING_LEARNING, '2-1-1-9', 'توفّر المدرسة برامج إثرائية للموهوبين وخططاً فردية لذوي الإعاقة (IEP)', EtecMaturityLevel::STARTING, 70, 'التربية الخاصة والموهوبون'],
            [EtecDomain::TEACHING_LEARNING, '2-2-1-1', 'ينوّع المعلمون في أساليب وأدوات التقويم التكويني والختامي', EtecMaturityLevel::PROGRESSING, 82, 'لجنة الاختبارات'],
            [EtecDomain::TEACHING_LEARNING, '2-2-1-2', 'يحلّل المعلمون نتائج التقويم ويقدّمون تغذية راجعة بنّاءة للمتعلمين', EtecMaturityLevel::PROGRESSING, 79, 'لجنة التحصيل'],
            [EtecDomain::TEACHING_LEARNING, '2-2-1-3', 'تطبّق المدرسة خططاً علاجية فعالة لمعالجة الفاقد التعليمي', EtecMaturityLevel::STARTING, 68, 'وكيل الشؤون التعليمية'],
            [EtecDomain::TEACHING_LEARNING, '2-2-1-4', 'تتحقق المدرسة من عدالة وجودة بناء الاختبارات وفق جدول المواصفات', EtecMaturityLevel::PROGRESSING, 83, 'لجنة الاختبارات'],
            // المجال 3: نواتج التعلم (نافس) (13 مؤشراً)
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-1', 'يحقق المتعلمون نتائج متقدمة في القراءة في الاختبارات الوطنية (نافس)', EtecMaturityLevel::STARTING, 68, 'لجنة نافس'],
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-2', 'يحقق المتعلمون نتائج متقدمة في الرياضيات في الاختبارات الوطنية (نافس)', EtecMaturityLevel::STARTING, 66, 'لجنة نافس'],
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-3', 'يحقق المتعلمون نتائج متقدمة في العلوم في الاختبارات الوطنية (نافس)', EtecMaturityLevel::STARTING, 69, 'لجنة نافس'],
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-4', 'تحقق المدرسة تحسناً سنوياً متدرجاً في مؤشرات نافس والتحصيل', EtecMaturityLevel::STARTING, 70, 'وكيل الشؤون التعليمية'],
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-5', 'تقلّص المدرسة الفجوة في الأداء بين الفصول والمهارات الأساسية', EtecMaturityLevel::STARTING, 67, 'لجنة التحصيل'],
            [EtecDomain::LEARNING_OUTCOMES, '3-1-1-6', 'يحقق طلاب المرحلة الثانوية نتائج متميزة في القدرات والتحصيلي', EtecMaturityLevel::STARTING, 71, 'لجنة التميز'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-1', 'يُظهر المتعلمون اعتزازاً بالقيم الإسلامية والهوية الوطنية السعودية', EtecMaturityLevel::EXCELLING, 93, 'وكيل شؤون الطلاب'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-2', 'يُظهر المتعلمون اتجاهات إيجابية نحو ذواتهم والتعلم المستمر', EtecMaturityLevel::PROGRESSING, 85, 'الموجه الطلابي'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-3', 'يلتزم المتعلمون بقواعد السلوك الإيجابي والانضباط المدرسي اليومي', EtecMaturityLevel::PROGRESSING, 86, 'وكيل شؤون الطلاب'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-4', 'يُظهر المتعلمون ارتفاعاً في نسب الحضور والمواظبة وتقليص الغياب', EtecMaturityLevel::PROGRESSING, 84, 'وكيل شؤون الطلاب'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-5', 'يشارك المتعلمون بفاعلية في العمل التطوعي (40 ساعة) وخدمة المجتمع', EtecMaturityLevel::PROGRESSING, 82, 'رائد النشاط'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-6', 'يُظهر المتعلمون وعياً بالمواطنة الرقمية والأمن السيبراني', EtecMaturityLevel::PROGRESSING, 80, 'أمين مصادر التعلم'],
            [EtecDomain::LEARNING_OUTCOMES, '3-2-1-7', 'يحقق المتعلمون مشاركات وإنجازات في المسابقات الوطنية (إبداع وموهبة)', EtecMaturityLevel::STARTING, 74, 'رائد النشاط'],
            // المجال 4: البيئة المدرسية (13 مؤشراً)
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-1', 'يتمتع المبنى المدرسي بتنظيم وتصميم ملائم لعدد المتعلمين والمرحلة', EtecMaturityLevel::PROGRESSING, 85, 'المساعد الإداري'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-2', 'تتوافر فصول دراسية مجهزة ومريحة وذات إضاءة وتهوية مناسبة', EtecMaturityLevel::PROGRESSING, 84, 'وكيل الشؤون المدرسية'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-3', 'تتوافر معامل علمية وحاسوبية ومصادر تعلم مجهزة ومفعّلة', EtecMaturityLevel::PROGRESSING, 80, 'أمين مصادر التعلم'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-4', 'تتوافر مرافق مهيأة للطلاب ذوي الإعاقة تسهل الوصول الشامل', EtecMaturityLevel::STARTING, 74, 'المساعد الإداري'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-5', 'تحافظ المدرسة على نظافة المبنى والمرافق ودورات المياه يومياً', EtecMaturityLevel::PROGRESSING, 86, 'المساعد الإداري'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-1-1-6', 'تنفّذ المدرسة الصيانة الوقائية والطارئة للمبنى والتجهيزات بانتظام', EtecMaturityLevel::PROGRESSING, 82, 'المساعد الإداري'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-1', 'تتوافر في المدرسة اشتراطات الأمن والسلامة ووسائل الإطفاء المفحوصة', EtecMaturityLevel::EXCELLING, 92, 'منسق الأمن والسلامة'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-2', 'تطبّق المدرسة خطط الطوارئ وتجارب الإخلاء الفرضية الدورية', EtecMaturityLevel::EXCELLING, 90, 'منسق الأمن والسلامة'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-3', 'تتوافر عيادة مدرسية مجهزة وسجل دقيق للحالات الصحية المزمنة', EtecMaturityLevel::PROGRESSING, 83, 'الموجه الصحي'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-4', 'يلتزم المقصف المدرسي بالاشتراطات الصحية والغذائية المعتمدة', EtecMaturityLevel::PROGRESSING, 85, 'لجنة المقصف'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-5', 'تنظّم المدرسة حركة النقل المدرسي والسلامة المرورية عند الدخول والانصراف', EtecMaturityLevel::PROGRESSING, 84, 'وكيل شؤون الطلاب'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-6', 'تتوافر ملاعب وساحات آمنة لممارسة الأنشطة الرياضية والبدنية', EtecMaturityLevel::PROGRESSING, 81, 'معلم التربية البدنية'],
            [EtecDomain::SCHOOL_ENVIRONMENT, '4-2-1-7', 'تعزّز المدرسة ممارسات الاستدامة البيئية والمدرسة الخضراء', EtecMaturityLevel::STARTING, 75, 'رائد النشاط'],
        ];

        $created = 0;
        foreach ($defaults as [$domain, $code, $title, $level, $score, $owner]) {
            $exists = SchoolEtecIndicator::where('school_id', $user->school_id)
                ->where('academic_year', $year)
                ->where('code', $code)
                ->exists();

            if (! $exists) {
                SchoolEtecIndicator::create([
                    'school_id' => $user->school_id,
                    'academic_year' => $year,
                    'domain' => $domain,
                    'code' => $code,
                    'title' => $title,
                    'maturity_level' => $level,
                    'score_pct' => $score,
                    'target_pct' => 90,
                    'owner_name' => $owner,
                    'updated_by' => $user->id,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تمت تهيئة {$created} مؤشراً معيارياً لهيئة تقويم التعليم (ETEC) بنجاح."
                : 'المؤشرات المعيارية مهيأة مسبقاً لهذا العام الدراسي.',
            'created' => $created,
        ]);
    }

    public function storeIndicator(StoreEtecIndicatorRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $indicator = SchoolEtecIndicator::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'domain' => $v['domain'],
            'code' => trim($v['code']),
            'title' => trim($v['title']),
            'description' => $v['description'] ?? null,
            'maturity_level' => $v['maturity_level'],
            'score_pct' => (int) $v['score_pct'],
            'target_pct' => (int) ($v['target_pct'] ?? 90),
            'owner_name' => $v['owner_name'] ?? null,
            'notes' => $v['notes'] ?? null,
            'updated_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إضافة مؤشر التقويم الذاتي بنجاح.',
            'indicator' => ['id' => $indicator->id],
        ], 201);
    }

    public function updateIndicator(UpdateEtecIndicatorRequest $request, SchoolEtecIndicator $indicator): JsonResponse
    {
        $indicator->update(array_merge($request->validated(), [
            'updated_by' => $request->user()->id,
        ]));

        return response()->json([
            'message' => 'تم تحديث تقييم المؤشر بنجاح.',
            'indicator' => [
                'id' => $indicator->id,
                'score_pct' => $indicator->fresh()->score_pct,
                'maturity_level' => $indicator->fresh()->maturity_level->value,
            ],
        ]);
    }

    public function destroyIndicator(Request $request, SchoolEtecIndicator $indicator): JsonResponse
    {
        if ($indicator->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا المؤشر.');
        }

        $indicator->delete();

        return response()->json(['message' => 'تم حذف المؤشر بنجاح.']);
    }

    public function storeEvidence(StoreEtecEvidenceRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $indicator = SchoolEtecIndicator::findOrFail($v['indicator_id']);
        if ($indicator->school_id !== $user->school_id) {
            abort(403, 'غير مصرح لك بإرفاق شاهد لهذا المؤشر.');
        }

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store("etec-evidences/{$user->school_id}", 'local');
        }

        $evidence = SchoolEtecEvidence::create([
            'school_id' => $user->school_id,
            'indicator_id' => $indicator->id,
            'title' => trim($v['title']),
            'description' => $v['description'] ?? null,
            'evidence_date' => $v['evidence_date'] ?? now()->toDateString(),
            'file_path' => $filePath,
            'external_url' => $v['external_url'] ?? null,
            'uploaded_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ الشاهد الرقمي في الحقيبة بنجاح.',
            'evidence' => ['id' => $evidence->id],
        ], 201);
    }

    public function destroyEvidence(Request $request, SchoolEtecEvidence $evidence): JsonResponse
    {
        if ($evidence->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الشاهد.');
        }

        if ($evidence->file_path) {
            Storage::disk('local')->delete($evidence->file_path);
            Storage::disk('public')->delete($evidence->file_path);
        }

        $evidence->delete();

        return response()->json(['message' => 'تم حذف الشاهد الرقمي بنجاح.']);
    }

    public function showEvidenceFile(Request $request, SchoolEtecEvidence $evidence): StreamedResponse
    {
        abort_unless((int) $evidence->school_id === (int) $request->user()->school_id, 403);

        if (! $evidence->file_path) {
            abort(404);
        }

        if (Storage::disk('local')->exists($evidence->file_path)) {
            return Storage::disk('local')->response($evidence->file_path);
        }

        if (Storage::disk('public')->exists($evidence->file_path)) {
            return Storage::disk('public')->response($evidence->file_path);
        }

        abort(404);
    }

    public function storeAction(StoreImprovementActionRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $action = SchoolImprovementAction::create([
            'school_id' => $user->school_id,
            'indicator_id' => $v['indicator_id'] ?? null,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'domain' => $v['domain'],
            'action_title' => trim($v['action_title']),
            'gap_description' => $v['gap_description'] ?? null,
            'responsible_name' => $v['responsible_name'] ?? null,
            'due_date' => $v['due_date'] ?? null,
            'status' => $v['status'],
            'progress_pct' => (int) ($v['progress_pct'] ?? 0),
            'kpi_target' => $v['kpi_target'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إضافة إجراء التحسين المدرسي بنجاح.',
            'action' => ['id' => $action->id],
        ], 201);
    }

    public function updateAction(UpdateImprovementActionRequest $request, SchoolImprovementAction $action): JsonResponse
    {
        $action->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث حالة إجراء التحسين بنجاح.',
            'action' => [
                'id' => $action->id,
                'status' => $action->fresh()->status->value,
                'progress_pct' => $action->fresh()->progress_pct,
            ],
        ]);
    }

    public function destroyAction(Request $request, SchoolImprovementAction $action): JsonResponse
    {
        if ($action->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف إجراء التحسين هذا.');
        }

        $action->delete();

        return response()->json(['message' => 'تم حذف إجراء التحسين بنجاح.']);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $schoolId = $request->user()->school_id;
        $rows = SchoolEtecIndicator::withCount('evidences')
            ->where('school_id', $schoolId)
            ->orderBy('code')
            ->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'الرمز',
                'المجال',
                'المؤشر',
                'مستوى الأداء',
                'التقييم الحالي (%)',
                'المستهدف (%)',
                'عدد الشواهد',
                'المسؤول',
            ]);

            foreach ($rows as $ind) {
                fputcsv($out, [
                    $ind->code,
                    $ind->domain->label(),
                    $ind->title,
                    $ind->maturity_level->label(),
                    $ind->score_pct,
                    $ind->target_pct,
                    $ind->evidences_count,
                    $ind->owner_name ?? '',
                ]);
            }

            fclose($out);
        }, 'school-etec-excellence-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function simulateVisit(SimulateVisitRequest $request, ComplianceVisitSimulatorService $simulator): JsonResponse
    {
        $v = $request->validated();
        $result = $simulator->simulate(
            $request->user()->school_id,
            $v['academic_year'] ?? '1447-1448',
            $v['visit_date'] ?? null,
            $v['boosts'] ?? []
        );

        return response()->json($result);
    }

    public function updateSla(UpdateComplianceSlaRequest $request, SchoolEtecIndicator $indicator): JsonResponse
    {
        if ($indicator->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();
        $indicator->update([
            'cadence' => $v['cadence'],
            'sla_status' => $v['sla_status'],
            'due_date' => $v['due_date'] ?? null,
            'visit_target_date' => $v['visit_target_date'] ?? null,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تم تحديث إعدادات المهلة النظامية (SLA) بنجاح.',
            'indicator' => [
                'id' => $indicator->id,
                'cadence' => $indicator->cadence,
                'sla_status' => $indicator->sla_status,
                'due_date' => $indicator->due_date?->toDateString(),
            ],
        ]);
    }

    private function bandFromScore(int $score): string
    {
        return match (true) {
            $score >= 90 => 'التميز',
            $score >= 75 => 'التقدم',
            $score >= 50 => 'الانطلاق',
            default => 'التهيئة',
        };
    }
}
