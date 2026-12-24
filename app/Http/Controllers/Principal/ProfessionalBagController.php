<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ProfessionalBagSection;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreProfessionalBagItemRequest;
use App\Http\Requests\Principal\UpdateProfessionalBagItemRequest;
use App\Models\SchoolProfessionalBagItem;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfessionalBagController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $staffOptions = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::TEACHER->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'role'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'role_label' => $u->role->label(),
            ])
            ->values();

        return Inertia::render('Principal/ProfessionalBag', [
            'schoolName' => $request->user()->school?->name ?? '',
            'sections' => collect(ProfessionalBagSection::cases())->map(fn (ProfessionalBagSection $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
            'staffOptions' => $staffOptions,
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $query = SchoolProfessionalBagItem::where('school_id', $request->user()->school_id);
        if ($sec = ProfessionalBagSection::tryFrom((string) $request->input('section', ''))) {
            $query->where('section', $sec->value);
        }

        $items = $query->latest('id')->get()->map(fn (SchoolProfessionalBagItem $i) => [
            'id' => $i->id,
            'section' => $i->section->value,
            'section_label' => $i->section->label(),
            'target_person_name' => $i->target_person_name ?? 'كافة المنسوبين',
            'title' => $i->title,
            'status' => $i->status,
            'due_date' => $i->due_date?->toDateString(),
            'completion_pct' => $i->completion_pct,
            'notes' => $i->notes ?? '',
        ]);

        $all = SchoolProfessionalBagItem::where('school_id', $request->user()->school_id)->get();

        return response()->json([
            'items' => $items,
            'stats' => [
                'total' => $all->count(),
                'avg_completion' => $all->count() > 0 ? (int) round($all->avg('completion_pct')) : 0,
                'start_of_year' => $all->where('section', ProfessionalBagSection::START_OF_YEAR)->count(),
                'staff_discipline' => $all->where('section', ProfessionalBagSection::STAFF_DISCIPLINE)->count(),
                'professional_dev' => $all->where('section', ProfessionalBagSection::PROFESSIONAL_DEV)->count(),
            ],
        ]);
    }

    public function store(StoreProfessionalBagItemRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $item = SchoolProfessionalBagItem::create([
            'school_id' => $user->school_id,
            'section' => $v['section'],
            'target_person_name' => $v['target_person_name'] ?? null,
            'title' => trim($v['title']),
            'status' => $v['status'] ?? ($v['completion_pct'] >= 100 ? 'completed' : 'in_progress'),
            'due_date' => $v['due_date'] ?? null,
            'completion_pct' => $v['completion_pct'],
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ البند في حقيبة بداية العام والتطوير المهني بنجاح.',
            'item' => ['id' => $item->id],
        ], 201);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $defaults = [
            [
                'section' => ProfessionalBagSection::START_OF_YEAR,
                'target_person_name' => 'لجنة الاستعداد المدرسي',
                'title' => 'اكتمال جاهزية الفصول والمختبرات وتوزيع الكتب الدراسية',
                'status' => 'completed',
                'completion_pct' => 100,
                'notes' => 'تم التحقق الميداني قبل انطلاق الأسبوع الأول.',
            ],
            [
                'section' => ProfessionalBagSection::STAFF_DISCIPLINE,
                'target_person_name' => 'كافة المعلمين والإداريين',
                'title' => 'تفعيل سجل الحضور والانصراف المبكر والمناوبة الصباحية',
                'status' => 'in_progress',
                'completion_pct' => 85,
                'notes' => 'متابعة أسبوعية عبر نظام فارس والحضور الإلكتروني.',
            ],
            [
                'section' => ProfessionalBagSection::PROFESSIONAL_DEV,
                'target_person_name' => 'هيئة التدريس',
                'title' => 'خطة التطوير المهني الفردية في أدوات الذكاء الاصطناعي والتقويم التكويني',
                'status' => 'in_progress',
                'completion_pct' => 70,
                'notes' => '3 ساعات تدريبية معتمدة لكل معلم.',
            ],
        ];

        $created = 0;
        foreach ($defaults as $d) {
            $exists = SchoolProfessionalBagItem::where('school_id', $user->school_id)
                ->where('title', $d['title'])
                ->exists();
            if (! $exists) {
                SchoolProfessionalBagItem::create([
                    'school_id' => $user->school_id,
                    'created_by' => $user->id,
                    ...$d,
                ]);
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل {$created} بنود معيارية للحقيبة المهنية بنجاح."
                : 'البنود المعيارية محمّلة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function update(UpdateProfessionalBagItemRequest $request, SchoolProfessionalBagItem $item): JsonResponse
    {
        $v = $request->validated();

        if (isset($v['title'])) {
            $v['title'] = trim($v['title']);
        }
        if (array_key_exists('completion_pct', $v) && ! array_key_exists('status', $v)) {
            $v['status'] = ((int) $v['completion_pct']) >= 100 ? 'completed' : 'in_progress';
        }

        $item->update($v);
        $fresh = $item->fresh();

        return response()->json([
            'message' => 'تم تحديث البند ونسبة الإنجاز بنجاح.',
            'item' => [
                'id' => $fresh->id,
                'completion_pct' => $fresh->completion_pct,
                'status' => $fresh->status,
            ],
        ]);
    }

    public function destroy(Request $request, SchoolProfessionalBagItem $item): JsonResponse
    {
        if ($item->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $item->delete();

        return response()->json(['message' => 'تم حذف البند.']);
    }
}
