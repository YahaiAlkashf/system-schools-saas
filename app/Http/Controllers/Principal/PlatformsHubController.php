<?php

namespace App\Http\Controllers\Principal;

use App\Enums\InitiativeStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreVisionInitiativeRequest;
use App\Models\SchoolVisionInitiative;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlatformsHubController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/PlatformsHub', [
            'schoolName' => $request->user()->school?->name ?? '',
            'platforms' => $this->officialPlatforms18(),
            'statuses' => collect(InitiativeStatus::cases())->map(fn (InitiativeStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function initiatives(Request $request): JsonResponse
    {
        $rows = SchoolVisionInitiative::where('school_id', $request->user()->school_id)
            ->latest('id')
            ->get()
            ->map(fn (SchoolVisionInitiative $i) => [
                'id' => $i->id,
                'pillar' => $i->pillar,
                'title' => $i->title,
                'owner_name' => $i->owner_name ?? '',
                'progress_pct' => $i->progress_pct,
                'status' => $i->status->value,
                'status_label' => $i->status->label(),
                'description' => $i->description ?? '',
            ]);

        return response()->json(['initiatives' => $rows]);
    }

    public function storeInitiative(StoreVisionInitiativeRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $row = SchoolVisionInitiative::create([
            'school_id' => $user->school_id,
            'pillar' => trim($v['pillar']),
            'title' => trim($v['title']),
            'owner_name' => $v['owner_name'] ?? null,
            'progress_pct' => (int) ($v['progress_pct'] ?? 0),
            'status' => $v['status'],
            'description' => $v['description'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل مبادرة رؤية 2030 والتحول الرقمي بنجاح.',
            'initiative' => ['id' => $row->id],
        ], 201);
    }

    public function destroyInitiative(Request $request, SchoolVisionInitiative $initiative): JsonResponse
    {
        if ($initiative->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $initiative->delete();

        return response()->json(['message' => 'تم حذف المبادرة.']);
    }

    private function officialPlatforms18(): array
    {
        return [
            ['name' => 'نظام نور المركزي', 'cat' => 'إدارة تعليمية', 'url' => 'https://noor.moe.gov.sa', 'desc' => 'البوابة المركزية لإدارة شؤون الطلاب والدرجات والقبول والتسجيل.'],
            ['name' => 'منصة مدرستي', 'cat' => 'تعليم إلكتروني', 'url' => 'https://schools.madrasati.sa', 'desc' => 'البيئة الافتراضية المتكاملة للدروس والواجبات والاختبارات والتفاعل.'],
            ['name' => 'منصة التميز (ETEC)', 'cat' => 'تقويم وجودة', 'url' => 'https://etec.gov.sa', 'desc' => 'هيئة تقويم التعليم والتدريب والتقويم المدرسي الخارجي والذاتي.'],
            ['name' => 'نظام فارس للموارد البشرية', 'cat' => 'موارد بشرية', 'url' => 'https://sshr.moe.gov.sa', 'desc' => 'الخدمة الذاتية للمعلمين والإداريين والإجازات والترقيات والرواتب.'],
            ['name' => 'بوابة عين الإثرائية', 'cat' => 'محتوى رقمي', 'url' => 'https://ien.edu.sa', 'desc' => 'المقررات التفاعلية والدروس المصورة وبنوك الأسئلة لجميع المراحل.'],
            ['name' => 'منصة الاختبارات الوطنية (نافس)', 'cat' => 'تقويم نواتج', 'url' => 'https://etec.gov.sa', 'desc' => 'قياس التحصيل الدراسي في القراءة والرياضيات والعلوم.'],
            ['name' => 'المركز الوطني للقياس (قياس)', 'cat' => 'اختبارات معيارية', 'url' => 'https://e-services.etec.gov.sa', 'desc' => 'اختبارات القدرات العامة والتحصيلي والرخص المهنية للمعلمين.'],
            ['name' => 'المنصة الوطنية للعمل التطوعي', 'cat' => 'تطوع 2030', 'url' => 'https://nvg.gov.sa', 'desc' => 'توثيق الفرص والساعات التطوعية المعتمدة للطلبة والمنسوبين.'],
            ['name' => 'منصة إحسان للعمل الخيري', 'cat' => 'تكافل مجتمعي', 'url' => 'https://ehsan.sa', 'desc' => 'المنصة الوطنية للعمل الخيري والمبادرات المجتمعية الموثوقة.'],
            ['name' => 'المعهد الوطني للتطوير المهني التعليمي', 'cat' => 'تطوير مهني', 'url' => 'https://niepd.moe.gov.sa', 'desc' => 'البرامج التدريبية المعتمدة لشاغلي الوظائف التعليمية.'],
            ['name' => 'مؤسسة الملك عبدالعزيز للموهبة (موهبة)', 'cat' => 'موهبة وإبداع', 'url' => 'https://www.mawhiba.org', 'desc' => 'رعاية الموهوبين والأولمبياد الوطني للإبداع العلمي (إبداع).'],
            ['name' => 'منصة روضتي (الطفولة المبكرة)', 'cat' => 'طفولة مبكرة', 'url' => 'https://rawdti.moe.gov.sa', 'desc' => 'البيئة التعليمية التفاعلية لرياض الأطفال والطفولة المبكرة.'],
            ['name' => 'بوابة تواصل وزارة التعليم', 'cat' => 'خدمة المستفيدين', 'url' => 'https://tawasul.moe.gov.sa', 'desc' => 'قناة رفع الاستفسارات والمقترحات والبلاغات الرسمية للوزارة.'],
            ['name' => 'منصة حضوري', 'cat' => 'انضباط وظيفي', 'url' => 'https://moe.gov.sa', 'desc' => 'التحقق الذكي من الحضور والانصراف اليومي لمنسوبي المدرسة.'],
            ['name' => 'منصة دروب الوطنية', 'cat' => 'تطوير مهني', 'url' => 'https://doroob.sa', 'desc' => 'دورات المهارات الرقمية والقيادية والإدارية المعتمدة.'],
            ['name' => 'منصة مسار (الموارد البشرية)', 'cat' => 'موارد بشرية', 'url' => 'https://masar.sa', 'desc' => 'الخدمات الإلكترونية للوظيفة العامة والتطوير الإداري.'],
            ['name' => 'شركة تطوير للخدمات التعليمية', 'cat' => 'شريك استراتيجي', 'url' => 'https://t4edu.com', 'desc' => 'مشاريع التحول الرقمي والنقل المدرسي والمباني التعليمية.'],
            ['name' => 'الهيئة الوطنية للأمن السيبراني', 'cat' => 'أمن سيبراني', 'url' => 'https://nca.gov.sa', 'desc' => 'أدلة التوعية السيبرانية وحماية البيانات والمواطنة الرقمية.'],
        ];
    }
}
