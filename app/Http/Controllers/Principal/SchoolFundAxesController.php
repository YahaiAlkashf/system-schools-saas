<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Models\SchoolFundAxis;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolFundAxesController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/SchoolFundAxes', [
            'schoolName' => $request->user()->school?->name ?? '',
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $axes = SchoolFundAxis::where('school_id', $schoolId)
            ->orderBy('axis_number')
            ->get()
            ->map(fn (SchoolFundAxis $a) => [
                'id' => $a->id,
                'axis_number' => $a->axis_number,
                'title' => $a->title,
                'allocated_amount' => (float) $a->allocated_amount,
                'spent_amount' => (float) $a->spent_amount,
                'remaining_amount' => round((float) $a->allocated_amount - (float) $a->spent_amount, 2),
                'committee_decision' => $a->committee_decision ?? '',
                'is_approved' => $a->is_approved,
            ]);

        return response()->json([
            'axes' => $axes,
            'stats' => [
                'total_axes' => $axes->count(),
                'approved_axes' => $axes->where('is_approved', true)->count(),
                'total_allocated' => round((float) $axes->sum('allocated_amount'), 2),
                'total_spent' => round((float) $axes->sum('spent_amount'), 2),
            ],
        ]);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $titles = [
            1 => 'قرار تشكيل لجنة الصندوق المدرسي وتوزيع المهام',
            2 => 'الميزانية التشغيلية المعتمدة والاعتماد المالي السنوي',
            3 => 'بند الصيانة الوقائية والإصلاحات الطارئة',
            4 => 'بند النظافة العامة ومستلزمات البيئة المدرسية',
            5 => 'بند النشاط الطلابي والبرامج اللاصفية',
            6 => 'بند التوجيه الطلابي وبرامج الرعاية السلوكية',
            7 => 'بند الوسائل التعليمية ومصادر التعلم والمختبرات',
            8 => 'بند الأمن والسلامة وطفايات الحريق والإسعافات',
            9 => 'بند الجوائز التحفيزية وتكريم المتفوقين',
            10 => 'بند الضيافة الرسمية والاجتماعات واللجان',
            11 => 'بند الطباعة والتصوير والأدوات المكتبية',
            12 => 'إيرادات وعوائد المقصف المدرسي والرقابة الصحية',
            13 => 'سجل السُّلف والعُهد المالية المؤقتة وتصفيتها',
            14 => 'سجل الفواتير الضريبية الإلكترونية وسندات الصرف',
            15 => 'محاضر الجرد المالي الدوري والمطابقة البنكية',
            16 => 'بند المبادرات المجتمعية والشراكة الأسرية',
            17 => 'التقرير الختامي للصندوق المدرسي وإخلاء الطرف المالي',
        ];

        $created = 0;
        foreach ($titles as $num => $title) {
            $exists = SchoolFundAxis::where('school_id', $user->school_id)
                ->where('axis_number', $num)
                ->exists();
            if (! $exists) {
                SchoolFundAxis::create([
                    'school_id' => $user->school_id,
                    'axis_number' => $num,
                    'title' => $title,
                    'allocated_amount' => 0,
                    'spent_amount' => 0,
                    'is_approved' => false,
                    'updated_by' => $user->id,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تفعيل محاور الصندوق المدرسي الـ 17 بنجاح."
                : 'محاور الصندوق المدرسي الـ 17 مفعّلة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function update(Request $request, SchoolFundAxis $axis): JsonResponse
    {
        if ($axis->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validate([
            'allocated_amount' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'spent_amount' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'committee_decision' => ['nullable', 'string', 'max:200'],
            'is_approved' => ['required', 'boolean'],
        ]);

        $axis->update([
            ...$v,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json(['message' => "تم حفظ بيانات المحور ({$axis->axis_number}) بنجاح."]);
    }
}
