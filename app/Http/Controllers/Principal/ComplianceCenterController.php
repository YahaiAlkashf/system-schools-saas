<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ComplianceAgreementType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\AcceptComplianceRequest;
use App\Models\ComplianceAcknowledgment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ComplianceCenterController extends Controller
{
    /**
     * The 12 regulatory guardrails & boundaries with Saudi MOE systems.
     *
     * @return list<array<string, string>>
     */
    public static function complianceMatrix(): array
    {
        return [
            ['code' => 'CG-01', 'system' => 'نظام نور (Noor)', 'boundary' => 'الدرجات والشهادات الرسمية والتسجيل النهائي للطلاب مرجعه الحصري نظام نور.', 'midrak_role' => 'إعداد المسودات والخطط والتحليلات والسجلات التنظيمية الداعمة دون استبدال نور.'],
            ['code' => 'CG-02', 'system' => 'منصة مدرستي', 'boundary' => 'الحصص الافتراضية والواجبات الرسمية المعتمدة تبقى عبر منصة مدرستي.', 'midrak_role' => 'تنظيم الجداول والانتظار والمبادرات الإثرائية والخطط العلاجية المساندة.'],
            ['code' => 'CG-03', 'system' => 'نظام فارس', 'boundary' => 'الإجازات والترقيات والرواتب والقرارات الوظيفية الرسمية مرجعها نظام فارس.', 'midrak_role' => 'توثيق المساءلات الداخلية وتكليفات اللجان وملفات الأداء المدرسي.'],
            ['code' => 'CG-04', 'system' => 'تطبيق حضوري', 'boundary' => 'إثبات الحضور والانصراف الرسمي للموظفين مرجعه تطبيق حضوري.', 'midrak_role' => 'توزيع حصص الانتظار اليومية والإشراف والمناوبة التشغيلية فقط.'],
            ['code' => 'CG-05', 'system' => 'حماية البيانات (PDPL / سدايا)', 'boundary' => 'حظر تداول السجلات الطبية أو السلوكية الحساسة لغير المخولين.', 'midrak_role' => 'عزل السجلات السرية (الصحة والتوجيه) بصلاحيات مقيدة وسجل تدقيق (Audit Trail).'],
            ['code' => 'CG-06', 'system' => 'عدم الازدواجية التنظيمية', 'boundary' => 'منع إنشاء قواعد بيانات موازية تتعارض مع السجل الوزاري المعتمد.', 'midrak_role' => 'اعتماد مبدأ الإدخال الموحد والتصدير والاستيراد المنضبط من وإلى الأنظمة الرسمية.'],
            ['code' => 'CG-07', 'system' => 'الاختبارات والكنترول', 'boundary' => 'رصد الدرجات النهائية وإصدار الشهادات يتم حصراً في نظام نور.', 'midrak_role' => 'تجهيز سجلات اللجان والكنترول الـ 110 ومدقق التناقضات وحزمة الأرشفة A4.'],
            ['code' => 'CG-08', 'system' => 'الهيئة (ETEC) والتقويم الذاتي', 'boundary' => 'رفع ملفات التقويم الخارجي والاعتماد المدرسي عبر منصة التميز المعتمدة.', 'midrak_role' => 'بناء مصفوفة الشواهد ومؤشرات الجاهزية وتجهيز حزمة الزيارة الميدانية.'],
            ['code' => 'CG-09', 'system' => 'الوعي الفكري والأزمات', 'boundary' => 'التعامل مع الحالات الأمنية أو الفكرية الحرجة يتم عبر القنوات الرسمية المعتمدة.', 'midrak_role' => 'التوعية الوقائية المجدولة (36 أسبوعاً) والتوثيق المشفر مع إخفاء الهوية.'],
            ['code' => 'CG-10', 'system' => 'الصحة المدرسية', 'boundary' => 'التشخيص الطبي والوصفات العلاجية من اختصاص الجهات الصحية المعتمدة.', 'midrak_role' => 'حفظ الاستمارات الـ 16 التنظيمية والتبليغ المدرسي بسرية تامة.'],
            ['code' => 'CG-11', 'system' => 'المالية والعهدة والمقصف', 'boundary' => 'الصرف الحكومي الرسمي يخضع لضوابط الميزانية التشغيلية ولوائح الوزارة.', 'midrak_role' => 'توثيق محاضر الصرف والعهد والتقارير التنظيمية الداخلية.'],
            ['code' => 'CG-12', 'system' => 'الأمن السيبراني والاستضافة', 'boundary' => 'الالتزام بضوابط الأمن السيبراني (NCA) وحفظ البيانات داخل المملكة.', 'midrak_role' => 'تشفير الجلسات، عزل بيانات كل مدرسة (Tenant Isolation)، ومنع تصدير البيانات دون تفويض.'],
        ];
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        $acknowledgment = ComplianceAcknowledgment::query()
            ->where('user_id', $user->id)
            ->where('agreement_type', ComplianceAgreementType::FIRST_LOGIN_DISCLAIMER->value)
            ->where('version', ComplianceAcknowledgment::CURRENT_VERSION)
            ->first();

        $schoolAcksCount = ComplianceAcknowledgment::query()
            ->where('school_id', $user->school_id)
            ->where('version', ComplianceAcknowledgment::CURRENT_VERSION)
            ->count();

        return Inertia::render('Principal/ComplianceCenter', [
            'schoolName' => $school?->name ?? '',
            'ministryCode' => $school?->ministry_code ?? '',
            'version' => ComplianceAcknowledgment::CURRENT_VERSION,
            'matrix' => self::complianceMatrix(),
            'acknowledgment' => $acknowledgment ? [
                'accepted_at' => $acknowledgment->accepted_at?->format('Y-m-d H:i'),
                'version' => $acknowledgment->version,
                'ip_address' => $acknowledgment->ip_address,
            ] : null,
            'schoolAcksCount' => $schoolAcksCount,
        ]);
    }

    public function accept(AcceptComplianceRequest $request): JsonResponse
    {
        $user = $request->user();
        $type = ComplianceAgreementType::tryFrom((string) $request->input('agreement_type'))
            ?? ComplianceAgreementType::FIRST_LOGIN_DISCLAIMER;

        $ack = ComplianceAcknowledgment::updateOrCreate(
            [
                'user_id' => $user->id,
                'agreement_type' => $type->value,
                'version' => ComplianceAcknowledgment::CURRENT_VERSION,
            ],
            [
                'school_id' => $user->school_id,
                'accepted_at' => now(),
                'ip_address' => $request->ip(),
            ]
        );

        return response()->json([
            'message' => 'تم توثيق إقرار التوافق التنظيمي وحماية البيانات بنجاح.',
            'acknowledgment' => [
                'accepted_at' => $ack->accepted_at?->format('Y-m-d H:i'),
                'version' => $ack->version,
            ],
        ]);
    }
}
