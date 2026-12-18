<?php

namespace App\Http\Controllers\Principal;

use App\Enums\EarlyChildhoodDomain;
use App\Enums\EarlyChildhoodMastery;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreEarlyChildhoodActivityRequest;
use App\Models\EarlyChildhoodActivity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EarlyChildhoodController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/EarlyChildhood', [
            'schoolName' => $request->user()->school?->name ?? '',
            'domains' => collect(EarlyChildhoodDomain::cases())->map(fn (EarlyChildhoodDomain $d) => [
                'value' => $d->value,
                'label' => $d->label(),
            ])->values(),
            'masteryLevels' => collect(EarlyChildhoodMastery::cases())->map(fn (EarlyChildhoodMastery $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $query = EarlyChildhoodActivity::where('school_id', $request->user()->school_id);
        if ($domain = EarlyChildhoodDomain::tryFrom((string) $request->input('domain', ''))) {
            $query->where('domain', $domain->value);
        }

        $rows = $query->latest('activity_date')->latest('id')->get()->map(fn (EarlyChildhoodActivity $a) => [
            'id' => $a->id,
            'child_name' => $a->child_name ?? 'مجموعة الفصل',
            'age_group' => $a->age_group,
            'domain' => $a->domain->value,
            'domain_label' => $a->domain->label(),
            'activity_title' => $a->activity_title,
            'mastery_level' => $a->mastery_level->value,
            'mastery_label' => $a->mastery_level->label(),
            'sensory_tools' => $a->sensory_tools ?? '',
            'teacher_notes' => $a->teacher_notes ?? '',
            'activity_date' => $a->activity_date?->toDateString(),
        ]);

        return response()->json([
            'activities' => $rows,
            'stats' => [
                'total' => $rows->count(),
                'mastered' => $rows->where('mastery_level', EarlyChildhoodMastery::MASTERED->value)->count(),
                'needs_support' => $rows->where('mastery_level', EarlyChildhoodMastery::NEEDS_SUPPORT->value)->count(),
            ],
        ]);
    }

    public function store(StoreEarlyChildhoodActivityRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $act = EarlyChildhoodActivity::create([
            'school_id' => $user->school_id,
            'child_name' => $v['child_name'] ?? null,
            'age_group' => $v['age_group'],
            'domain' => $v['domain'],
            'activity_title' => trim($v['activity_title']),
            'mastery_level' => $v['mastery_level'],
            'sensory_tools' => $v['sensory_tools'] ?? null,
            'teacher_notes' => $v['teacher_notes'] ?? null,
            'activity_date' => $v['activity_date'],
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم توثيق نشاط اللعب المنظم والتهيئة الحسية بنجاح.',
            'activity' => ['id' => $act->id],
        ], 201);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $defaults = [
            [
                'age_group' => '4-5 سنوات',
                'domain' => EarlyChildhoodDomain::SENSORY_MOTOR,
                'activity_title' => 'فرز الألوان والأحجام بالرمل الحسي والملقط الخشبي',
                'mastery_level' => EarlyChildhoodMastery::DEVELOPING,
                'sensory_tools' => 'صندوق رمل طبيعي، ملاقط خشبية، مكعبات ملونة',
                'teacher_notes' => 'تنمية العضلات الدقيقة والتآزر البصري الحركي.',
            ],
            [
                'age_group' => '5-6 سنوات',
                'domain' => EarlyChildhoodDomain::LANGUAGE_COMM,
                'activity_title' => 'مسرح العرائس وسرد القصة المصورة',
                'mastery_level' => EarlyChildhoodMastery::MASTERED,
                'sensory_tools' => 'دمى أصابع، بطاقات قصصية متسلسلة',
                'teacher_notes' => 'إثراء الحصيلة اللغوية والجرأة في التعبير أمام الأقران.',
            ],
            [
                'age_group' => '3-4 سنوات',
                'domain' => EarlyChildhoodDomain::SOCIAL_EMOTIONAL,
                'activity_title' => 'ركن التعايش الأسري وتبادل الأدوار',
                'mastery_level' => EarlyChildhoodMastery::DEVELOPING,
                'sensory_tools' => 'أدوات مطبخ آمنة، بطاقات المشاعر',
                'teacher_notes' => 'تعزيز مهارات المشاركة والانتظار والتعاطف.',
            ],
            [
                'age_group' => '5-6 سنوات',
                'domain' => EarlyChildhoodDomain::COGNITIVE,
                'activity_title' => 'مطابقة الأنماط الهندسية والأعداد بالخرز',
                'mastery_level' => EarlyChildhoodMastery::MASTERED,
                'sensory_tools' => 'خرز خشبي، بطاقات أنماط، لوحة عدّ',
                'teacher_notes' => 'تنمية التفكير المنطقي والاستعداد للرياضيات.',
            ],
        ];

        $created = 0;
        foreach ($defaults as $item) {
            $exists = EarlyChildhoodActivity::where('school_id', $user->school_id)
                ->where('activity_title', $item['activity_title'])
                ->exists();
            if (! $exists) {
                EarlyChildhoodActivity::create([
                    'school_id' => $user->school_id,
                    'child_name' => 'مجموعة الفصل',
                    'activity_date' => now()->toDateString(),
                    'created_by' => $user->id,
                    ...$item,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل {$created} أنشطة نموذجية للطفولة المبكرة بنجاح."
                : 'الأنشطة النموذجية محمّلة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function destroy(Request $request, EarlyChildhoodActivity $activity): JsonResponse
    {
        if ($activity->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $activity->delete();

        return response()->json(['message' => 'تم حذف النشاط.']);
    }
}
