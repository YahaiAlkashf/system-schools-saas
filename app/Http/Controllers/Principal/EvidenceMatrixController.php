<?php

namespace App\Http\Controllers\Principal;

use App\Enums\EtecDomain;
use App\Enums\SchoolToolkitKey;
use App\Http\Controllers\Controller;
use App\Models\SchoolEtecIndicator;
use App\Models\SchoolInnovativeKpi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EvidenceMatrixController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/EvidenceMatrix', [
            'schoolName' => $request->user()->school?->name ?? '',
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;

        $indicators = SchoolEtecIndicator::withCount('evidences')
            ->where('school_id', $schoolId)
            ->orderBy('code')
            ->get();

        $domainToolkitMap = [
            EtecDomain::SCHOOL_ADMINISTRATION->value => SchoolToolkitKey::LEADERSHIP,
            EtecDomain::TEACHING_LEARNING->value => SchoolToolkitKey::EDUCATIONAL_AFFAIRS,
            EtecDomain::LEARNING_OUTCOMES->value => SchoolToolkitKey::EXAMS_ASSESSMENT,
            EtecDomain::SCHOOL_ENVIRONMENT->value => SchoolToolkitKey::SCHOOL_ENVIRONMENT,
        ];

        $matrixRows = $indicators->map(function (SchoolEtecIndicator $ind) use ($domainToolkitMap) {
            $tk = $domainToolkitMap[$ind->domain->value] ?? SchoolToolkitKey::LEADERSHIP;
            $hasGap = $ind->evidences_count === 0 || $ind->score_pct < $ind->target_pct;

            return [
                'id' => $ind->id,
                'code' => $ind->code,
                'title' => $ind->title,
                'domain_label' => $ind->domain->label(),
                'toolkit_key' => $tk->value,
                'toolkit_label' => $tk->label(),
                'score_pct' => $ind->score_pct,
                'target_pct' => $ind->target_pct,
                'evidences_count' => $ind->evidences_count,
                'has_gap' => $hasGap,
            ];
        })->values();

        $innovative = SchoolInnovativeKpi::where('school_id', $schoolId)
            ->orderBy('id')
            ->get()
            ->map(fn (SchoolInnovativeKpi $k) => [
                'id' => $k->id,
                'code' => $k->code,
                'title' => $k->title,
                'category' => $k->category,
                'score_pct' => $k->score_pct,
                'target_pct' => $k->target_pct,
                'toolkit_key' => $k->toolkit_key,
                'notes' => $k->notes ?? '',
            ]);

        return response()->json([
            'matrix' => $matrixRows,
            'innovative' => $innovative,
            'stats' => [
                'total_etec' => $matrixRows->count(),
                'with_gaps' => $matrixRows->where('has_gap', true)->count(),
                'innovative_count' => $innovative->count(),
                'innovative_avg' => $innovative->count() > 0 ? (int) round($innovative->avg('score_pct')) : 0,
            ],
        ]);
    }

    public function seedInnovative(Request $request): JsonResponse
    {
        $user = $request->user();
        $kpis = [
            ['M1', 'نسبة التصفير الورقي للمعاملات', 'الحوكمة والتحول الرقمي', SchoolToolkitKey::LEADERSHIP->value, 84],
            ['M2', 'معدل سرعة اعتماد المعاملات فوق العتبة', 'الحوكمة والتحول الرقمي', SchoolToolkitKey::LEADERSHIP->value, 90],
            ['M3', 'عدالة توزيع حصص الانتظار بين المعلمين', 'الشؤون التعليمية', SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, 96],
            ['M4', 'نسبة تغطية حصص الانتظار بأنشطة تفاعلية', 'الشؤون التعليمية', SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, 92],
            ['M5', 'زمن رصد الغياب وإشعار الأسرة (< 40 ثانية)', 'شؤون الطلاب', SchoolToolkitKey::STUDENT_AFFAIRS->value, 88],
            ['M6', 'تفعيل بطاقات الأسرة الأسبوعية «ارتقاء»', 'الأسرة والمجتمع', SchoolToolkitKey::STUDENT_FAMILY_PORTAL->value, 82],
            ['M7', 'دقة الكشف المبكر عن التعثّر «نَبِّهْ AI»', 'التوجيه الطلابي', SchoolToolkitKey::COUNSELING_GUIDANCE->value, 89],
            ['M8', 'نسبة إغلاق خطط التدخّل العلاجي', 'التوجيه الطلابي', SchoolToolkitKey::COUNSELING_GUIDANCE->value, 85],
            ['M9', 'نسبة التزام الطلاب بـ 40 ساعة تطوعية', 'النشاط الطلابي', SchoolToolkitKey::ACTIVITIES_MEDIA->value, 78],
            ['M10', 'اكتمال خطط الدمج الفردية (IEP)', 'التربية الخاصة', SchoolToolkitKey::SPECIAL_ED_GIFTED->value, 91],
            ['M11', 'جاهزية الصندوق المدرسي والمحاور الـ 17', 'المالية والمرافق', SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES->value, 93],
            ['M12', 'جرد الأصول والعُهد بوسم QR الذكي', 'المالية والمرافق', SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES->value, 87],
            ['M13', 'نسبة استخدام المختبرات ومصادر التعلم', 'المختبرات والمصادر', SchoolToolkitKey::LABS_DIGITAL_LIBRARY->value, 81],
            ['M14', 'متوسط جاهزية الطلاب في القدرات والتحصيلي', 'الاختبارات والتقويم', SchoolToolkitKey::EXAMS_ASSESSMENT->value, 79],
            ['M15', 'التطوير المهني الفردي للمعلمين (ساعات)', 'المعلم الذكي', SchoolToolkitKey::SMART_TEACHER->value, 86],
            ['M16', 'الانضباط الوظيفي الصباحي والمناوبات', 'المعلم الذكي', SchoolToolkitKey::SMART_TEACHER->value, 94],
            ['M17', 'نسبة تنفيذ الإذاعة المدرسية الذكية', 'النشاط والإعلام', SchoolToolkitKey::ACTIVITIES_MEDIA->value, 90],
            ['M18', 'التغطية الإعلامية للفعاليات المدرسية', 'النشاط والإعلام', SchoolToolkitKey::ACTIVITIES_MEDIA->value, 83],
            ['M19', 'إتقان مهارات الطفولة المبكرة والتهيئة', 'الطفولة المبكرة', SchoolToolkitKey::VOCATIONAL_EARLY_CHILDHOOD->value, 88],
            ['M20', 'تفعيل وحدات التعليم المهني والتقني', 'التعليم المهني', SchoolToolkitKey::VOCATIONAL_EARLY_CHILDHOOD->value, 80],
            ['M21', 'كفاءة استهلاك الورق والمدرسة الخضراء', 'البيئة المدرسية', SchoolToolkitKey::SCHOOL_ENVIRONMENT->value, 85],
            ['M22', 'التكامل والربط مع المنصات الرسمية الـ 18', 'القيادة', SchoolToolkitKey::LEADERSHIP->value, 95],
            ['M23', 'درجة النضج الرقمي اليومي (AI Governor)', 'الجودة والتقويم', SchoolToolkitKey::QUALITY_EVALUATION->value, 91],
        ];

        $created = 0;
        foreach ($kpis as [$code, $title, $category, $tk, $score]) {
            $exists = SchoolInnovativeKpi::where('school_id', $user->school_id)
                ->where('code', $code)
                ->exists();
            if (! $exists) {
                SchoolInnovativeKpi::create([
                    'school_id' => $user->school_id,
                    'code' => $code,
                    'title' => $title,
                    'category' => $category,
                    'toolkit_key' => $tk,
                    'score_pct' => $score,
                    'target_pct' => 95,
                    'updated_by' => $user->id,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل منظومة الـ 23 مؤشراً مبتكراً (M1–M23) بنجاح."
                : 'المؤشرات المبتكرة الـ 23 محمّلة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function updateInnovative(Request $request, SchoolInnovativeKpi $kpi): JsonResponse
    {
        if ($kpi->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validate([
            'score_pct' => ['required', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $kpi->update([
            'score_pct' => $v['score_pct'],
            'notes' => $v['notes'] ?? $kpi->notes,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json(['message' => "تم تحديث المؤشر {$kpi->code} بنجاح."]);
    }
}
