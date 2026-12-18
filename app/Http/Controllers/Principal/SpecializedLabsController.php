<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SpecializedLabTrack;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreSpecializedLabModuleRequest;
use App\Models\SpecializedLabModule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SpecializedLabsController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/SpecializedLabs', [
            'schoolName' => $request->user()->school?->name ?? '',
            'tracks' => collect(SpecializedLabTrack::cases())->map(fn (SpecializedLabTrack $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $query = SpecializedLabModule::where('school_id', $request->user()->school_id);
        if ($track = SpecializedLabTrack::tryFrom((string) $request->input('track', ''))) {
            $query->where('track', $track->value);
        }

        $rows = $query->latest('id')->get()->map(fn (SpecializedLabModule $m) => [
            'id' => $m->id,
            'track' => $m->track->value,
            'track_label' => $m->track->label(),
            'title' => $m->title,
            'level_badge' => $m->level_badge ?? '',
            'target_grade' => $m->target_grade ?? '',
            'objective' => $m->objective,
            'procedure_steps' => $m->procedure_steps ?? '',
            'resource_link' => $m->resource_link ?? '',
        ]);

        $all = SpecializedLabModule::where('school_id', $request->user()->school_id)->get();

        return response()->json([
            'modules' => $rows,
            'stats' => [
                'total' => $all->count(),
                'english_ielts' => $all->where('track', SpecializedLabTrack::ENGLISH_IELTS)->count(),
                'science_lab' => $all->where('track', SpecializedLabTrack::SCIENCE_LAB)->count(),
                'vocational_career' => $all->where('track', SpecializedLabTrack::VOCATIONAL_CAREER)->count(),
            ],
        ]);
    }

    public function store(StoreSpecializedLabModuleRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $mod = SpecializedLabModule::create([
            'school_id' => $user->school_id,
            'track' => $v['track'],
            'title' => trim($v['title']),
            'level_badge' => $v['level_badge'] ?? null,
            'target_grade' => $v['target_grade'] ?? null,
            'objective' => trim($v['objective']),
            'procedure_steps' => $v['procedure_steps'] ?? null,
            'resource_link' => $v['resource_link'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم إضافة الوحدة التدريبية التخصصية بنجاح.',
            'module' => ['id' => $mod->id],
        ], 201);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $defaults = [
            [
                'track' => SpecializedLabTrack::ENGLISH_IELTS,
                'title' => 'محاكي المحادثة والكتابة الأكاديمية (IELTS Task 2)',
                'level_badge' => 'B2 → IELTS 6.5',
                'target_grade' => 'المرحلة الثانوية',
                'objective' => 'تدريب الطلاب على هيكلة مقال أكاديمي مترابط ومهارات المقابلة الشفوية.',
                'procedure_steps' => "1. قراءة السؤال وتحديد الفكرة المحورية.\n2. كتابة المقدمة وفقرتي دعم وخاتمة في 40 دقيقة.\n3. مراجعة المفردات الأكاديمية والتصحيح الذاتي.",
            ],
            [
                'track' => SpecializedLabTrack::SCIENCE_LAB,
                'title' => 'تجربة المعايرة الحمضية القاعدية وقياس pH',
                'level_badge' => 'مختبر كيمياء افتراضي',
                'target_grade' => 'ثاني وثالث ثانوي',
                'objective' => 'حساب تركيز محلول مجهول باستخدام السحاحة وكاشف الفينولفثالين.',
                'procedure_steps' => "1. تجهيز الأدوات ومعايرة السحاحة.\n2. إضافة قطرتين من الكاشف للدورق المخروطي.\n3. تسجيل نقطة التكافؤ وحساب المولارية.",
            ],
            [
                'track' => SpecializedLabTrack::VOCATIONAL_CAREER,
                'title' => 'مسار ريادة الأعمال الرقمية وتطوير الويب الأساسي',
                'level_badge' => 'مهارات مستقبلية',
                'target_grade' => 'ثالث متوسط — ثانوي',
                'objective' => 'بناء نموذج مشروع تقني مصغّر وعرضه أمام لجنة التحكيم المدرسية.',
                'procedure_steps' => "1. تحديد مشكلة واقعية واقتراح حل رقمي.\n2. تصميم نموذج أولي (Prototype).\n3. إعداد عرض تقديمي من 5 شرائح.",
            ],
        ];

        $created = 0;
        foreach ($defaults as $item) {
            $exists = SpecializedLabModule::where('school_id', $user->school_id)
                ->where('title', $item['title'])
                ->exists();
            if (! $exists) {
                SpecializedLabModule::create([
                    'school_id' => $user->school_id,
                    'created_by' => $user->id,
                    ...$item,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل {$created} وحدات تخصصية نموذجية بنجاح."
                : 'الوحدات التخصصية النموذجية محمّلة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function destroy(Request $request, SpecializedLabModule $module): JsonResponse
    {
        if ($module->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $module->delete();

        return response()->json(['message' => 'تم حذف الوحدة التدريبية.']);
    }
}
