<?php

namespace App\Http\Controllers\Principal;

use App\Enums\EducationTrackType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreCurriculumPlanRequest;
use App\Http\Requests\Principal\StoreSchoolSubjectRequest;
use App\Http\Requests\Principal\UpdateCurriculumPlanRequest;
use App\Models\SchoolCurriculumPlan;
use App\Models\SchoolSubject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CurriculumPortalController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/CurriculumPortal', [
            'schoolName' => $request->user()->school?->name ?? '',
            'tracks' => collect(EducationTrackType::cases())->map(fn (EducationTrackType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $base = SchoolCurriculumPlan::where('school_id', $schoolId);

        $all = (clone $base)->get();
        $avgCompletion = $all->count() > 0
            ? (int) round($all->avg(fn (SchoolCurriculumPlan $p) => $p->completionPercentage()))
            : 0;

        $stats = [
            'total_plans' => $all->count(),
            'total_weeks' => $all->sum(fn (SchoolCurriculumPlan $p) => is_array($p->weeks) ? count($p->weeks) : 0),
            'avg_completion' => $avgCompletion,
            'tracks_covered' => $all->pluck('education_track')->unique()->count(),
        ];

        $query = clone $base;
        if ($track = EducationTrackType::tryFrom((string) $request->input('education_track', ''))) {
            $query->where('education_track', $track->value);
        }
        if ($term = trim((string) $request->input('term', ''))) {
            $query->where('term', $term);
        }
        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('subject_name', 'like', "%{$search}%")
                    ->orWhere('grade_name', 'like', "%{$search}%")
                    ->orWhere('teacher_name', 'like', "%{$search}%");
            });
        }

        $plans = $query->latest('id')->get()->map(fn (SchoolCurriculumPlan $p) => [
            'id' => $p->id,
            'academic_year' => $p->academic_year,
            'term' => $p->term,
            'education_track' => $p->education_track->value,
            'education_track_label' => $p->education_track->label(),
            'stage' => $p->stage,
            'grade_name' => $p->grade_name,
            'subject_name' => $p->subject_name,
            'teacher_name' => $p->teacher_name ?? '',
            'weeks' => $p->weeks ?? [],
            'completion_pct' => $p->completionPercentage(),
            'notes' => $p->notes ?? '',
        ]);

        $subjects = SchoolSubject::where('school_id', $schoolId)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'stage']);

        return response()->json([
            'plans' => $plans,
            'stats' => $stats,
            'subjects' => $subjects,
        ]);
    }

    public function listSubjects(Request $request): JsonResponse
    {
        $subjects = SchoolSubject::where('school_id', $request->user()->school_id)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'stage']);

        return response()->json(['subjects' => $subjects]);
    }

    public function storeSubject(StoreSchoolSubjectRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $subject = SchoolSubject::create([
            'school_id' => $user->school_id,
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'stage' => $validated['stage'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => "تمت إضافة المادة «{$subject->name}» بنجاح.",
            'subject' => $subject->only(['id', 'name', 'code', 'stage']),
        ], 201);
    }

    public function destroySubject(Request $request, SchoolSubject $subject): JsonResponse
    {
        if ($subject->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه المادة.');
        }

        $subject->delete();

        return response()->json(['message' => 'تم حذف المادة من قائمة المواد المقررة.']);
    }

    public function seedDefaults(Request $request): JsonResponse
    {
        $user = $request->user();
        $year = trim((string) $request->input('academic_year', '1447-1448')) ?: '1447-1448';

        $defaults = [
            [
                'term' => 'الفصل الأول',
                'education_track' => EducationTrackType::PUBLIC,
                'stage' => 'المرحلة الثانوية',
                'grade_name' => 'الأول الثانوي (مسارات)',
                'subject_name' => 'الرياضيات 1-1',
                'weeks' => [
                    ['week_no' => 1, 'topic' => 'التبرير الاستقرائي والتخمين', 'objective' => 'كتابة التخمينات وتقديم أمثلة مضادة', 'completed' => true],
                    ['week_no' => 2, 'topic' => 'المنطق والعبارات الشرطية', 'objective' => 'إنشاء جداول الصواب وتحليل العبارات', 'completed' => true],
                    ['week_no' => 3, 'topic' => 'التبرير الاستنتاجي والمسلمات', 'objective' => 'تطبيق قانون الفصل والقياس المنطقي', 'completed' => false],
                    ['week_no' => 4, 'topic' => 'المستقيمان المتوازيان والقاطع', 'objective' => 'تحديد الزوايا المتبادلة والمتناظرة', 'completed' => false],
                ],
            ],
            [
                'term' => 'الفصل الأول',
                'education_track' => EducationTrackType::PUBLIC,
                'stage' => 'المرحلة المتوسطة',
                'grade_name' => 'الثالث المتوسط',
                'subject_name' => 'لغتي الخالدة',
                'weeks' => [
                    ['week_no' => 1, 'topic' => 'وحدة حقوق وواجبات — نص الاستماع', 'objective' => 'فهم المسموع واستخلاص الأفكار الرئيسة', 'completed' => true],
                    ['week_no' => 2, 'topic' => 'الصنف اللغوي: اسم الفاعل', 'objective' => 'صياغة اسم الفاعل من الثلاثي وغير الثلاثي', 'completed' => false],
                    ['week_no' => 3, 'topic' => 'الأسلوب اللغوي: القسم', 'objective' => 'تمييز أركان أسلوب القسم وتوظيفه', 'completed' => false],
                ],
            ],
            [
                'term' => 'الفصل الأول',
                'education_track' => EducationTrackType::INTERNATIONAL,
                'stage' => 'المرحلة الابتدائية',
                'grade_name' => 'Grade 6',
                'subject_name' => 'Science & STEM Inquiry',
                'weeks' => [
                    ['week_no' => 1, 'topic' => 'Cells & Living Systems', 'objective' => 'Compare plant and animal cell organelles', 'completed' => true],
                    ['week_no' => 2, 'topic' => 'Energy Transfer & Ecosystems', 'objective' => 'Model food webs and energy pyramids', 'completed' => true],
                    ['week_no' => 3, 'topic' => 'Lab Investigation & Data Analysis', 'objective' => 'Collect and interpret experimental data', 'completed' => false],
                ],
            ],
        ];

        $created = 0;
        foreach ($defaults as $row) {
            $exists = SchoolCurriculumPlan::where('school_id', $user->school_id)
                ->where('academic_year', $year)
                ->where('subject_name', $row['subject_name'])
                ->exists();

            if (! $exists) {
                SchoolCurriculumPlan::create(array_merge($row, [
                    'school_id' => $user->school_id,
                    'academic_year' => $year,
                    'created_by' => $user->id,
                ]));
                $created++;
            }
        }

        return response()->json([
            'message' => $created > 0
                ? "تم تحميل {$created} خطط فصلية نموذجية بنجاح."
                : 'الخطط الفصلية النموذجية موجودة مسبقاً.',
            'created' => $created,
        ]);
    }

    public function store(StoreCurriculumPlanRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $subjectName = trim($v['subject_name']);

        SchoolSubject::firstOrCreate(
            ['school_id' => $user->school_id, 'name' => $subjectName],
            ['stage' => trim($v['stage']) ?: null, 'created_by' => $user->id]
        );

        $plan = SchoolCurriculumPlan::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'term' => $v['term'],
            'education_track' => $v['education_track'],
            'stage' => trim($v['stage']),
            'grade_name' => trim($v['grade_name']),
            'subject_name' => $subjectName,
            'teacher_name' => $v['teacher_name'] ?? null,
            'weeks' => $v['weeks'],
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ الخطة الفصلية وتوزيع الأسابيع بنجاح.',
            'plan' => ['id' => $plan->id, 'completion_pct' => $plan->completionPercentage()],
        ], 201);
    }

    public function update(UpdateCurriculumPlanRequest $request, SchoolCurriculumPlan $plan): JsonResponse
    {
        $plan->update($request->validated());
        $fresh = $plan->fresh();

        return response()->json([
            'message' => 'تم تحديث الخطة الفصلية بنجاح.',
            'plan' => [
                'id' => $fresh->id,
                'completion_pct' => $fresh->completionPercentage(),
            ],
        ]);
    }

    public function destroy(Request $request, SchoolCurriculumPlan $plan): JsonResponse
    {
        if ($plan->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الخطة.');
        }

        $plan->delete();

        return response()->json(['message' => 'تم حذف الخطة الفصلية بنجاح.']);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $rows = SchoolCurriculumPlan::where('school_id', $request->user()->school_id)
            ->latest('id')
            ->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['المقرر', 'الصف', 'المرحلة', 'المسار التعليمي', 'الفصل الدراسي', 'المعلم', 'عدد الأسابيع', 'نسبة الإنجاز (%)']);

            foreach ($rows as $p) {
                fputcsv($out, [
                    $p->subject_name,
                    $p->grade_name,
                    $p->stage,
                    $p->education_track->label(),
                    $p->term,
                    $p->teacher_name ?? '',
                    is_array($p->weeks) ? count($p->weeks) : 0,
                    $p->completionPercentage(),
                ]);
            }

            fclose($out);
        }, 'school-curriculum-plans-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
