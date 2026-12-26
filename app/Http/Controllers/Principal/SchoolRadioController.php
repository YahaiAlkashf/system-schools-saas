<?php

namespace App\Http\Controllers\Principal;

use App\Enums\RadioBroadcastStatus;
use App\Enums\RadioThemeCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreRadioBroadcastRequest;
use App\Http\Requests\Principal\StoreRadioTemplateRequest;
use App\Http\Requests\Principal\UpdateRadioBroadcastRequest;
use App\Models\SchoolRadioBroadcast;
use App\Models\SchoolRadioTemplate;
use App\Services\AiRadioGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SchoolRadioController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/SchoolRadio', [
            'schoolName' => $request->user()->school?->name ?? '',
            'categories' => collect(RadioThemeCategory::cases())->map(fn (RadioThemeCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'statuses' => collect(RadioBroadcastStatus::cases())->map(fn (RadioBroadcastStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
            'templates' => $this->allTemplatesForSchool($request->user()->school_id),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $baseQuery = SchoolRadioBroadcast::where('school_id', $schoolId);

        $all = (clone $baseQuery)->get();
        $totalSegments = $all->sum(fn (SchoolRadioBroadcast $b) => is_array($b->segments) ? count($b->segments) : 0);

        $stats = [
            'total_broadcasts' => $all->count(),
            'scheduled' => $all->where('status', RadioBroadcastStatus::SCHEDULED)->count(),
            'presented' => $all->where('status', RadioBroadcastStatus::PRESENTED)->count(),
            'total_segments' => $totalSegments,
        ];

        $query = clone $baseQuery;

        if ($cat = RadioThemeCategory::tryFrom((string) $request->input('theme_category', ''))) {
            $query->where('theme_category', $cat->value);
        }

        if ($status = RadioBroadcastStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('supervisor_name', 'like', "%{$search}%")
                    ->orWhere('classroom_name', 'like', "%{$search}%");
            });
        }

        $templates = $this->allTemplatesForSchool($schoolId);
        $libraryHashes = [];
        foreach ($templates as $tpl) {
            $hash = $this->templateContentHash(
                (string) ($tpl['title'] ?? ''),
                (string) ($tpl['theme_category'] ?? ''),
                is_array($tpl['segments'] ?? null) ? $tpl['segments'] : []
            );
            $libraryHashes[$hash] = true;
        }

        $broadcasts = $query->latest('broadcast_date')->latest('id')->get()->map(function (SchoolRadioBroadcast $b) use ($libraryHashes) {
            $segments = is_array($b->segments) ? $b->segments : [];
            $hash = $this->templateContentHash($b->title, $b->theme_category->value, $segments);

            return [
                'id' => $b->id,
                'academic_year' => $b->academic_year,
                'title' => $b->title,
                'description' => $b->description ?? '',
                'theme_category' => $b->theme_category->value,
                'theme_category_label' => $b->theme_category->label(),
                'broadcast_date' => $b->broadcast_date?->toDateString(),
                'supervisor_name' => $b->supervisor_name ?? '',
                'classroom_name' => $b->classroom_name ?? '',
                'status' => $b->status->value,
                'status_label' => $b->status->label(),
                'segments' => $segments,
                'notes' => $b->notes ?? '',
                'in_library' => isset($libraryHashes[$hash]),
            ];
        });

        return response()->json([
            'broadcasts' => $broadcasts,
            'stats' => $stats,
            'templates' => $templates,
        ]);
    }

    public function store(StoreRadioBroadcastRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $broadcast = SchoolRadioBroadcast::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?? '1447-1448',
            'title' => trim($v['title']),
            'description' => isset($v['description']) && trim((string) $v['description']) !== '' ? trim((string) $v['description']) : null,
            'theme_category' => $v['theme_category'],
            'broadcast_date' => $v['broadcast_date'] ?? now()->toDateString(),
            'supervisor_name' => $v['supervisor_name'] ?? null,
            'classroom_name' => $v['classroom_name'] ?? null,
            'status' => $v['status'],
            'segments' => $v['segments'],
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ وجدولة الإذاعة المدرسية بنجاح.',
            'broadcast' => ['id' => $broadcast->id],
        ], 201);
    }

    public function update(UpdateRadioBroadcastRequest $request, SchoolRadioBroadcast $broadcast): JsonResponse
    {
        $broadcast->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث بيانات الإذاعة المدرسية بنجاح.',
            'broadcast' => [
                'id' => $broadcast->id,
                'status' => $broadcast->fresh()->status->value,
            ],
        ]);
    }

    public function destroy(Request $request, SchoolRadioBroadcast $broadcast): JsonResponse
    {
        if ($broadcast->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الإذاعة المدرسية.');
        }

        $broadcast->delete();

        return response()->json([
            'message' => 'تم حذف الإذاعة المدرسية بنجاح.',
        ]);
    }

    public function aiGenerate(Request $request, AiRadioGeneratorService $aiRadio): JsonResponse
    {
        $v = $request->validate([
            'title' => ['nullable', 'string', 'max:200'],
            'theme_category' => ['required', Rule::enum(RadioThemeCategory::class)],
            'description' => ['nullable', 'string', 'max:1500'],
        ], [
            'theme_category.required' => 'يرجى اختيار تصنيف الإذاعة.',
        ]);

        $user = $request->user();
        $result = $aiRadio->generate(
            $user->school,
            $user->id,
            (string) ($v['title'] ?? ''),
            RadioThemeCategory::from($v['theme_category']),
            (string) ($v['description'] ?? '')
        );

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['message'] ?? 'تعذّر توليد الإذاعة بالذكاء الاصطناعي.',
                'error_code' => $result['error_code'] ?? null,
                'quota' => $result['quota'] ?? null,
            ], $result['status'] ?? 422);
        }

        return response()->json([
            'message' => 'تم توليد فقرات الإذاعة المدرسية بالذكاء الاصطناعي بنجاح.',
            'generated' => [
                'title' => $result['title'],
                'description' => $result['description'],
                'segments' => $result['segments'],
                'key_source' => $result['key_source'],
                'provider_mode' => $result['provider_mode'],
                'model_used' => $result['model_used'],
            ],
            'quota' => $result['quota'],
        ]);
    }

    public function storeTemplate(StoreRadioTemplateRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $template = SchoolRadioTemplate::create([
            'school_id' => $user->school_id,
            'title' => $v['title'],
            'theme_category' => $v['theme_category'],
            'segments' => $v['segments'],
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تمت إضافة الإذاعة إلى مكتبة الإذاعات الجاهزة بنجاح.',
            'template' => $this->formatCustomTemplate($template),
        ], 201);
    }

    public function saveToLibrary(Request $request, SchoolRadioBroadcast $broadcast): JsonResponse
    {
        $user = $request->user();

        if ($broadcast->school_id !== $user->school_id) {
            abort(403, 'غير مصرح لك بإضافة هذه الإذاعة إلى المكتبة.');
        }

        $segments = collect($broadcast->segments ?? [])->map(fn ($seg) => [
            'title' => $seg['title'] ?? 'فقرة',
            'content' => $seg['content'] ?? '',
            'student_name' => '',
            'duration_min' => (int) ($seg['duration_min'] ?? 2),
        ])->values()->all();

        $targetHash = $this->templateContentHash(
            $broadcast->title,
            $broadcast->theme_category->value,
            $segments
        );

        foreach ($this->allTemplatesForSchool($user->school_id) as $tpl) {
            $existingHash = $this->templateContentHash(
                (string) ($tpl['title'] ?? ''),
                (string) ($tpl['theme_category'] ?? ''),
                is_array($tpl['segments'] ?? null) ? $tpl['segments'] : []
            );
            if ($existingHash === $targetHash) {
                return response()->json([
                    'message' => 'هذه الإذاعة مضافة بالفعل في مكتبة الإذاعات الجاهزة.',
                    'already_in_library' => true,
                ], 422);
            }
        }

        $template = SchoolRadioTemplate::create([
            'school_id' => $user->school_id,
            'title' => $broadcast->title,
            'theme_category' => $broadcast->theme_category,
            'segments' => $segments,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ الإذاعة في مكتبة الإذاعات الجاهزة بنجاح.',
            'template' => $this->formatCustomTemplate($template),
        ], 201);
    }

    public function destroyTemplate(Request $request, SchoolRadioTemplate $template): JsonResponse
    {
        if ($template->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الإذاعة من المكتبة.');
        }

        $template->delete();

        return response()->json(['message' => 'تم حذف الإذاعة من مكتبة المدرسة بنجاح.']);
    }

    private function allTemplatesForSchool(int $schoolId): array
    {
        $custom = SchoolRadioTemplate::where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (SchoolRadioTemplate $t) => $this->formatCustomTemplate($t))
            ->all();

        $builtIn = array_map(
            fn (array $tpl) => array_merge($tpl, ['is_custom' => false]),
            $this->readyTemplates()
        );

        return array_merge($custom, $builtIn);
    }

    private function formatCustomTemplate(SchoolRadioTemplate $t): array
    {
        return [
            'id' => 'custom_'.$t->id,
            'template_id' => $t->id,
            'is_custom' => true,
            'title' => $t->title,
            'theme_category' => $t->theme_category->value,
            'theme_category_label' => $t->theme_category->label(),
            'segments' => $t->segments ?? [],
        ];
    }

    /**
     * Build a normalized fingerprint for a broadcast/template (ignoring per-run student names)
     * so unchanged broadcasts are recognized as already saved in the library.
     */
    private function templateContentHash(string $title, string $themeCategory, array $segments): string
    {
        $normalizedSegments = array_values(array_map(fn ($seg) => [
            'title' => trim((string) ($seg['title'] ?? '')),
            'content' => trim((string) ($seg['content'] ?? '')),
            'duration_min' => (int) ($seg['duration_min'] ?? 2),
        ], $segments));

        return md5(json_encode([
            'title' => trim($title),
            'theme_category' => trim($themeCategory),
            'segments' => $normalizedSegments,
        ], JSON_UNESCAPED_UNICODE));
    }

    private function readyTemplates(): array
    {
        return [
            [
                'id' => 'discipline',
                'title' => 'الانضباط المدرسي طريق التفوق والنجاح',
                'theme_category' => RadioThemeCategory::ACADEMIC_EXCELLENCE->value,
                'theme_category_label' => RadioThemeCategory::ACADEMIC_EXCELLENCE->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'بسم الله الرحمن الرحيم، الحمد لله الذي علم بالقلم، والصلاة والسلام على أشرف الأنبياء والمرسلين. مديرنا الفاضل، معلمينا الكرام، زملائي الطلاب، أسعد الله صباحكم بكل خير في إذاعتنا حول الانضباط المدرسي.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'القرآن الكريم', 'content' => 'تلاوة عطرة من سورة العصر: {وَالْعَصْرِ * إِنَّ الإِنسَانَ لَفِي خُسْرٍ * إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ}.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الحديث الشريف', 'content' => 'قال رسول الله ﷺ: «نعمتان مغبون فيهما كثير من الناس: الصحة والفراغ».', 'student_name' => '', 'duration_min' => 1],
                    ['title' => 'كلمة الصباح', 'content' => 'الحضور المبكر والالتزام بالحصص الدراسية ليس مجرد التزام بالأنظمة، بل هو بناء لشخصية قيادية تحترم الوقت وتصنع مستقبلها بثقة وعزيمة.', 'student_name' => '', 'duration_min' => 3],
                    ['title' => 'هل تعلم', 'content' => 'هل تعلم أن انتظام الطالب في الحضور يرفع متوسط تحصيله الدراسي بأكثر من 25% مقارنة بالغياب المتكرر؟', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الخاتمة', 'content' => 'وفي الختام نسأل الله لنا ولكم يوماً دراسياً حافلاً بالعلم والجد والاجتهاد، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
            [
                'id' => 'parents',
                'title' => 'برّ الوالدين مفتاح البركة والتوفيق',
                'theme_category' => RadioThemeCategory::ISLAMIC_VALUES->value,
                'theme_category_label' => RadioThemeCategory::ISLAMIC_VALUES->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'الحمد لله الذي أمر بالإحسان للوالدين وقرن رضاه برضاهما، نرحب بكم أجمل ترحيب في إذاعتنا الصباحية عن أعظم القيم الإسلامية: بر الوالدين.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'القرآن الكريم', 'content' => 'آيات من سورة الإسراء: {وَقَضَى رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَاناً}.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الحديث الشريف', 'content' => 'عن عبد الله بن عمرو رضي الله عنهما عن النبي ﷺ قال: «رضا الرب في رضا الوالد، وسخط الرب في سخط الوالد».', 'student_name' => '', 'duration_min' => 1],
                    ['title' => 'كلمة الصباح', 'content' => 'من أعظم صور بر الوالدين لطالب العلم: الاجتهاد في الدراسة لإدخال السرور على قلبيهما، وخفض الجناح لهما، والدعاء لهما في كل صلاة.', 'student_name' => '', 'duration_min' => 3],
                    ['title' => 'الخاتمة', 'content' => 'اللهم احفظ والدينا وبارك في أعمارهم وارزقنا برهم، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
            [
                'id' => 'national',
                'title' => 'الوطن أمانة.. اعتزاز بالهوية ومسؤولية للمستقبل',
                'theme_category' => RadioThemeCategory::NATIONAL_IDENTITY->value,
                'theme_category_label' => RadioThemeCategory::NATIONAL_IDENTITY->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'صباح الولاء والانتماء لوطننا الغالي المملكة العربية السعودية، نجدد العهد بالعلم والعمل للمساهمة في تحقيق رؤية السعودية 2030.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'القرآن الكريم', 'content' => 'قوله تعالى: {وَإِذْ قَالَ إِبْرَاهِيمُ رَبِّ اجْعَلْ هَٰذَا بَلَداً آمِناً وَارْزُقْ أَهْلَهُ مِنَ الثَّمَرَاتِ}.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'كلمة الصباح', 'content' => 'حب الوطن يترجم بالأفعال: بالحفاظ على الممتلكات العامة والمدرسية، والاجتهاد في طلب العلم، وتمثيل الوطن بأرقى الأخلاق في كل مكان.', 'student_name' => '', 'duration_min' => 3],
                    ['title' => 'فقرة رؤية 2030', 'content' => 'تستهدف رؤية المملكة بناء جيل منافس عالمياً في العلوم والتقنية والابتكار، وأنت أيها الطالب حجر الأساس في هذا المستقبل المشرق.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الخاتمة', 'content' => 'حفظ الله وطننا وقيادتنا وأدام علينا نعمة الأمن والأمان، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
            [
                'id' => 'health_safety',
                'title' => 'صحتي وسلامتي.. إفطار صحي وسلامة رقمية',
                'theme_category' => RadioThemeCategory::HEALTH_SAFETY->value,
                'theme_category_label' => RadioThemeCategory::HEALTH_SAFETY->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'العقل السليم في الجسم السليم؛ نصحبكم اليوم في إذاعة توعوية تجمع بين الغذاء الصحي المتوازن والسلامة اليومية والرقمية.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الحديث الشريف', 'content' => 'قال رسول الله ﷺ: «المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف، وفي كل خير».', 'student_name' => '', 'duration_min' => 1],
                    ['title' => 'نصائح صحية', 'content' => '1) احرص على وجبة الإفطار قبل المدرسة. 2) اشرب كمية كافية من الماء. 3) نم مبكراً لمدة 8 ساعات لتعزيز التركيز والذاكرة.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'السلامة الرقمية', 'content' => 'لا تشارك كلمات المرور أو بياناتك الشخصية مع أي شخص عبر الإنترنت، واستخدم التقنية فيما ينفعك في التعلم وتطوير مهاراتك.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الخاتمة', 'content' => 'نتمنى لكم دوام الصحة والعافية والسلامة، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
            [
                'id' => 'volunteering',
                'title' => 'قيمة الإحسان والعمل التطوعي في المدرسة',
                'theme_category' => RadioThemeCategory::SOCIAL_SKILLS->value,
                'theme_category_label' => RadioThemeCategory::SOCIAL_SKILLS->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'الإحسان والعطاء يصنعان مجتمعاً متراحماً، وإذاعتنا اليوم تسلّط الضوء على ثقافة التطوع والتكافل داخل بيئتنا المدرسية.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'القرآن الكريم', 'content' => 'قوله تعالى: {وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ}.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'كلمة الصباح', 'content' => 'ابتسامتك لزميلك، ومساعدتك لمن يحتاج، والحفاظ على نظافة فصلك وساحة مدرستك، كلها صور مشرقة للعمل التطوعي اليومي.', 'student_name' => '', 'duration_min' => 3],
                    ['title' => 'الخاتمة', 'content' => 'فلنبادر جميعاً بعمل تطوعي صغير اليوم، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
            [
                'id' => 'teacher_day',
                'title' => 'يوم المعلم العالمي.. تقدير لصنّاع الأجيال',
                'theme_category' => RadioThemeCategory::SPECIAL_OCCASION->value,
                'theme_category_label' => RadioThemeCategory::SPECIAL_OCCASION->label(),
                'segments' => [
                    ['title' => 'المقدمة', 'content' => 'قم للمعلم وفّه التبجيلا.. كاد المعلم أن يكون رسولا. نخصص إذاعتنا اليوم لتكريم معلمينا الأفاضل وشكرهم على عطائهم المتواصل.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'كلمة شكر للمعلم', 'content' => 'معلمينا الكرام، أنتم من تضيئون لنا دروب المعرفة وتغرسون فينا القيم والطموح؛ شكراً لجهودكم وصبركم وتفانيكم.', 'student_name' => '', 'duration_min' => 3],
                    ['title' => 'واجب الطالب تجاه معلمه', 'content' => 'احترام المعلم والإنصات لشرحه والالتزام بتوجيهاته هو عنوان أدب طالب العلم وسبب بركة علمه.', 'student_name' => '', 'duration_min' => 2],
                    ['title' => 'الخاتمة', 'content' => 'جزاكم الله عنا خير الجزاء معلمينا الأفاضل، والسلام عليكم ورحمة الله وبركاته.', 'student_name' => '', 'duration_min' => 1],
                ],
            ],
        ];
    }
}
