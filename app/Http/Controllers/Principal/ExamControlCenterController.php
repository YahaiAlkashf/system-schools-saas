<?php

namespace App\Http\Controllers\Principal;

use App\Enums\ExamControlImportSource;
use App\Enums\ExamControlRecordStatus;
use App\Enums\ExamControlTerm;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\ExamControl\ImportExamDataRequest;
use App\Http\Requests\Principal\ExamControl\SaveExamControlRecordRequest;
use App\Http\Requests\Principal\ExamControl\SaveUnifiedMetaRequest;
use App\Models\ExamControlSetting;
use App\Models\SchoolBagRecord;
use App\Services\ExamControlConsistencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExamControlCenterController extends Controller
{
    private const EXAM_BAG_ID = '05';

    public function __construct(private readonly ExamControlConsistencyService $consistency) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        return Inertia::render('Principal/ExamControlCenter', [
            'school' => [
                'name' => $school?->name ?? '',
                'directorate' => $school?->education_directorate ?? '',
                'stage' => $school?->stage ?? '',
                'principal_name' => $user->name,
            ],
            'enums' => [
                'terms' => collect(ExamControlTerm::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
                'statuses' => collect(ExamControlRecordStatus::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
                'importSources' => collect(ExamControlImportSource::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
            ],
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $path = database_path('data/exam_control_catalog.json');
        $catalog = is_file($path) ? json_decode((string) file_get_contents($path), true) : ['sections' => [], 'forms' => [], 'summary' => []];

        $settings = ExamControlSetting::where('school_id', $schoolId)->first();
        $records = SchoolBagRecord::where('school_id', $schoolId)
            ->where('bag_id', self::EXAM_BAG_ID)
            ->where('record_code', 'like', 'EX-%')
            ->latest('id')
            ->get();

        $audit = $this->consistency->audit($settings, $records);

        $recordsByCode = [];
        foreach ($records as $r) {
            $recordsByCode[$r->record_code] = $this->formatRecord($r);
        }

        return response()->json([
            'summary' => [
                'sections_count' => $catalog['summary']['sections_count'] ?? 14,
                'forms_count' => $catalog['summary']['forms_count'] ?? 110,
                'saved_count' => $records->count(),
                'approved_count' => $records->where('status', ExamControlRecordStatus::APPROVED->value)->count(),
                'consistency_score' => $audit['score_pct'],
            ],
            'sections' => $catalog['sections'] ?? [],
            'forms' => $catalog['forms'] ?? [],
            'settings' => $this->formatSettings($settings, $request->user()->name),
            'records_by_code' => $recordsByCode,
            'records' => $records->map(fn (SchoolBagRecord $r) => $this->formatRecord($r))->values(),
            'audit' => $audit,
        ]);
    }

    public function saveMeta(SaveUnifiedMetaRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $settings = ExamControlSetting::updateOrCreate(
            ['school_id' => $user->school_id],
            [
                ...$v,
                'updated_by' => $user->id,
            ]
        );

        return response()->json([
            'message' => 'تم حفظ البيانات الموحدة لجميع نماذج الاختبارات بنجاح.',
            'settings' => $this->formatSettings($settings, $user->name),
        ]);
    }

    public function saveRecord(SaveExamControlRecordRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $record = SchoolBagRecord::updateOrCreate(
            [
                'school_id' => $user->school_id,
                'bag_id' => self::EXAM_BAG_ID,
                'record_code' => $v['record_code'],
            ],
            [
                'subbag_id' => $v['subbag_id'],
                'record_title' => $v['record_title'],
                'academic_year' => $v['academic_year'] ?? '1448هـ',
                'record_date' => $v['record_date'] ?? now()->toDateString(),
                'prepared_by' => $v['prepared_by'] ?? $user->name,
                'approved_by' => $v['status'] === ExamControlRecordStatus::APPROVED->value
                    ? ($v['approved_by'] ?? $user->name)
                    : ($v['approved_by'] ?? null),
                'status' => $v['status'],
                'summary' => $v['summary'] ?? null,
                'rows' => $v['rows'] ?? [],
                'meta' => $v['meta'] ?? [],
                'notes' => $v['notes'] ?? null,
                'created_by' => $user->id,
            ]
        );

        return response()->json([
            'message' => "تم حفظ نموذج الكنترول ({$record->record_code}) بنجاح.",
            'record' => $this->formatRecord($record),
        ], 201);
    }

    public function destroyRecord(Request $request, SchoolBagRecord $schoolBagRecord): JsonResponse
    {
        if ((int) $schoolBagRecord->school_id !== (int) $request->user()->school_id || $schoolBagRecord->bag_id !== self::EXAM_BAG_ID) {
            abort(403);
        }

        $schoolBagRecord->delete();

        return response()->json(['message' => 'تم حذف سجل الاختبار من الأرشيف.']);
    }

    public function importRoster(ImportExamDataRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $lines = preg_split('/\r\n|\r|\n/', trim($v['raw_lines'])) ?: [];
        $parsed = [];
        foreach ($lines as $line) {
            $clean = trim($line);
            if ($clean === '') {
                continue;
            }
            $parts = array_map('trim', preg_split('/[,;\t|]/', $clean) ?: [$clean]);
            $parsed[] = [
                'name' => $parts[0] ?? '',
                'grade' => $parts[1] ?? '',
                'hall' => $parts[2] ?? '',
            ];
        }

        $hallsCount = count(array_unique(array_filter(array_column($parsed, 'hall'))));

        $settings = ExamControlSetting::updateOrCreate(
            ['school_id' => $user->school_id],
            [
                'import_source' => $v['import_source'],
                'imported_roster' => $parsed,
                'total_students' => count($parsed),
                'total_halls' => $hallsCount > 0 ? $hallsCount : (ExamControlSetting::where('school_id', $user->school_id)->value('total_halls') ?? 0),
                'updated_by' => $user->id,
            ]
        );

        $sourceLabel = ExamControlImportSource::from($v['import_source'])->label();

        return response()->json([
            'message' => 'تم استيراد (' . count($parsed) . ") سجل من {$sourceLabel} وتحديث البيانات الموحدة تلقائياً.",
            'imported_count' => count($parsed),
            'settings' => $this->formatSettings($settings, $user->name),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatSettings(?ExamControlSetting $s, string $fallbackChair): array
    {
        return [
            'academic_year' => $s?->academic_year ?? '1448هـ',
            'term' => $s?->term instanceof ExamControlTerm ? $s->term->value : ExamControlTerm::FIRST->value,
            'term_label' => $s?->term instanceof ExamControlTerm ? $s->term->label() : ExamControlTerm::FIRST->label(),
            'committee_chair' => $s?->committee_chair ?? $fallbackChair,
            'control_head' => $s?->control_head ?? '',
            'total_students' => (int) ($s?->total_students ?? 0),
            'total_halls' => (int) ($s?->total_halls ?? 0),
            'total_proctors' => (int) ($s?->total_proctors ?? 0),
            'exams_start_date' => $s?->exams_start_date?->toDateString() ?? '',
            'exams_end_date' => $s?->exams_end_date?->toDateString() ?? '',
            'import_source' => $s?->import_source instanceof ExamControlImportSource ? $s->import_source->value : ExamControlImportSource::MANUAL->value,
            'imported_count' => is_array($s?->imported_roster) ? count($s->imported_roster) : 0,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatRecord(SchoolBagRecord $r): array
    {
        return [
            'id' => $r->id,
            'subbag_id' => $r->subbag_id,
            'record_code' => $r->record_code,
            'record_title' => $r->record_title,
            'academic_year' => $r->academic_year ?? '1448هـ',
            'record_date' => $r->record_date?->toDateString() ?? '',
            'prepared_by' => $r->prepared_by ?? '',
            'approved_by' => $r->approved_by ?? '',
            'status' => $r->status,
            'summary' => $r->summary ?? '',
            'rows' => is_array($r->rows) ? $r->rows : [],
            'meta' => is_array($r->meta) ? $r->meta : [],
            'notes' => $r->notes ?? '',
            'updated_at' => $r->updated_at?->format('Y-m-d H:i'),
        ];
    }
}
