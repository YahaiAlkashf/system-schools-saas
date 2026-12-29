<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Models\SchoolBagRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BagsRegistryController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        return Inertia::render('Principal/BagsRegistry', [
            'school' => [
                'name' => $school?->name ?? '',
                'stage' => $school?->stage ?? '',
                'city' => $school?->city ?? '',
                'ministry_number' => $school?->ministry_number ?? '',
                'directorate' => $school?->education_directorate ?? '',
                'principal_name' => $user->name,
            ],
        ]);
    }

    public function catalog(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $path = database_path('data/school_bags_registry.json');
        $registry = is_file($path) ? json_decode((string) file_get_contents($path), true) : ['sections' => [], 'summary' => [], 'bags' => []];

        $countsByCode = SchoolBagRecord::where('school_id', $schoolId)
            ->selectRaw('record_code, COUNT(*) as total')
            ->groupBy('record_code')
            ->pluck('total', 'record_code')
            ->all();

        $savedTotal = (int) array_sum($countsByCode);
        $approvedTotal = SchoolBagRecord::where('school_id', $schoolId)
            ->where('status', 'approved')
            ->count();

        return response()->json([
            'sections' => $registry['sections'] ?? [],
            'summary' => [
                'main_bags' => $registry['summary']['main_bags'] ?? 14,
                'sub_bags' => $registry['summary']['sub_bags'] ?? 137,
                'records' => $registry['summary']['records'] ?? 892,
                'saved_total' => $savedTotal,
                'approved_total' => $approvedTotal,
            ],
            'bags' => $registry['bags'] ?? [],
            'counts_by_code' => $countsByCode,
        ]);
    }

    public function records(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $query = SchoolBagRecord::where('school_id', $schoolId)->latest('id');

        if ($bagId = trim((string) $request->input('bag_id', ''))) {
            $query->where('bag_id', $bagId);
        }
        if ($code = trim((string) $request->input('record_code', ''))) {
            $query->where('record_code', $code);
        }
        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('record_title', 'like', "%{$search}%")
                    ->orWhere('record_code', 'like', "%{$search}%")
                    ->orWhere('summary', 'like', "%{$search}%");
            });
        }

        $items = $query->limit(200)->get()->map(fn (SchoolBagRecord $r) => $this->formatRecord($r));

        return response()->json(['records' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validate([
            'bag_id' => ['required', 'string', 'max:10'],
            'subbag_id' => ['required', 'string', 'max:20'],
            'record_code' => ['required', 'string', 'max:30'],
            'record_title' => ['required', 'string', 'max:255'],
            'academic_year' => ['nullable', 'string', 'max:40'],
            'record_date' => ['nullable', 'date'],
            'prepared_by' => ['nullable', 'string', 'max:160'],
            'approved_by' => ['nullable', 'string', 'max:160'],
            'status' => ['nullable', 'in:draft,approved'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'rows' => ['nullable', 'array', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $record = SchoolBagRecord::create([
            ...$v,
            'school_id' => $user->school_id,
            'status' => $v['status'] ?? 'draft',
            'record_date' => $v['record_date'] ?? now()->toDateString(),
            'academic_year' => $v['academic_year'] ?? '1448هـ',
            'prepared_by' => $v['prepared_by'] ?? $user->name,
            'approved_by' => ($v['status'] ?? 'draft') === 'approved' ? ($v['approved_by'] ?? $user->name) : ($v['approved_by'] ?? null),
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ السجل الرسمي في أرشيف المدرسة بنجاح.',
            'record' => $this->formatRecord($record),
        ], 201);
    }

    public function update(Request $request, SchoolBagRecord $schoolBagRecord): JsonResponse
    {
        if ((int) $schoolBagRecord->school_id !== (int) $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتعديل هذا السجل.');
        }

        $v = $request->validate([
            'academic_year' => ['nullable', 'string', 'max:40'],
            'record_date' => ['nullable', 'date'],
            'prepared_by' => ['nullable', 'string', 'max:160'],
            'approved_by' => ['nullable', 'string', 'max:160'],
            'status' => ['nullable', 'in:draft,approved'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'rows' => ['nullable', 'array', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $schoolBagRecord->update($v);

        return response()->json([
            'message' => 'تم تحديث السجل الرسمي بنجاح.',
            'record' => $this->formatRecord($schoolBagRecord->fresh()),
        ]);
    }

    public function destroy(Request $request, SchoolBagRecord $schoolBagRecord): JsonResponse
    {
        if ((int) $schoolBagRecord->school_id !== (int) $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا السجل.');
        }

        $schoolBagRecord->delete();

        return response()->json(['message' => 'تم حذف السجل من الأرشيف.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatRecord(SchoolBagRecord $r): array
    {
        return [
            'id' => $r->id,
            'bag_id' => $r->bag_id,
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
            'notes' => $r->notes ?? '',
            'updated_at' => $r->updated_at?->format('Y-m-d H:i'),
        ];
    }
}
