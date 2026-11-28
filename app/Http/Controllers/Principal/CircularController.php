<?php

namespace App\Http\Controllers\Principal;

use App\Enums\CircularCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveCircularRequest;
use App\Models\Circular;
use App\Models\CircularAttachment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CircularController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/PlanningGovernance/CircularsRegulations');
        }

        $schoolId = $request->user()->school_id;

        $query = Circular::query()
            ->with('attachments')
            ->where('school_id', $schoolId);

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($category = CircularCategory::tryFrom((string) $request->input('category', ''))) {
            $query->where('category', $category->value);
        }

        $items = $query->latest()->get()->map(fn (Circular $circular) => $this->serializeCircular($circular));

        return response()->json([
            'items' => $items,
            'total' => Circular::where('school_id', $schoolId)->count(),
        ]);
    }

    public function store(SaveCircularRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $schoolId = $request->user()->school_id;

        $circular = DB::transaction(function () use ($request, $validated, $schoolId) {
            $circular = Circular::create([
                'school_id' => $schoolId,
                'created_by' => $request->user()->id,
                'reference_number' => $validated['reference_number'] ?? null,
                'title' => $validated['title'],
                'category' => $validated['category'],
                'target_audience' => $validated['target_audience'] ?? null,
                'issue_date' => $validated['issue_date'] ?? null,
                'content' => $validated['content'] ?? null,
            ]);

            $this->storeUploadedFiles($request, $circular, $schoolId);

            return $circular;
        });

        $circular->load('attachments');

        return response()->json([
            'message' => 'تم إنشاء التعميم وحفظه بنجاح.',
            'item' => $this->serializeCircular($circular),
        ], 201);
    }

    public function update(SaveCircularRequest $request, Circular $circular): JsonResponse
    {
        $validated = $request->validated();
        $schoolId = $request->user()->school_id;

        DB::transaction(function () use ($request, $validated, $circular, $schoolId) {
            $circular->update([
                'reference_number' => $validated['reference_number'] ?? null,
                'title' => $validated['title'],
                'category' => $validated['category'],
                'target_audience' => $validated['target_audience'] ?? null,
                'issue_date' => $validated['issue_date'] ?? null,
                'content' => $validated['content'] ?? null,
            ]);

            // Delete requested removed attachments
            $removedIds = $validated['removed_attachment_ids'] ?? [];
            if (! empty($removedIds)) {
                $toDelete = CircularAttachment::query()
                    ->where('circular_id', $circular->id)
                    ->where('school_id', $schoolId)
                    ->whereIn('id', $removedIds)
                    ->get();

                foreach ($toDelete as $att) {
                    Storage::disk('local')->delete($att->file_path);
                    $att->delete();
                }
            }

            $this->storeUploadedFiles($request, $circular, $schoolId);
        });

        $circular->load('attachments');

        return response()->json([
            'message' => 'تم تحديث التعميم بنجاح.',
            'item' => $this->serializeCircular($circular),
        ]);
    }

    public function destroy(Request $request, Circular $circular): JsonResponse
    {
        if ($circular->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا التعميم.');
        }

        $circular->delete();

        return response()->json([
            'message' => 'تم حذف التعميم بنجاح.',
        ]);
    }

    public function downloadAttachment(Request $request, CircularAttachment $attachment): StreamedResponse
    {
        if ($attachment->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتحميل هذا المرفق.');
        }

        if (! Storage::disk('local')->exists($attachment->file_path)) {
            abort(404, 'الملف غير موجود.');
        }

        return Storage::disk('local')->download($attachment->file_path, $attachment->original_name);
    }

    private function storeUploadedFiles(Request $request, Circular $circular, int $schoolId): void
    {
        $files = $request->file('files', []);
        if (! is_array($files)) {
            return;
        }

        foreach ($files as $file) {
            if (! $file || ! $file->isValid()) {
                continue;
            }

            $path = $file->store("circulars/school_{$schoolId}", 'local');

            CircularAttachment::create([
                'circular_id' => $circular->id,
                'school_id' => $schoolId,
                'original_name' => $file->getClientOriginalName(),
                'file_path' => $path,
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize() ?: 0,
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeCircular(Circular $circular): array
    {
        return [
            'id' => $circular->id,
            'referenceNumber' => $circular->reference_number ?? '',
            'title' => $circular->title,
            'category' => $circular->category->value,
            'targetAudience' => $circular->target_audience ?? '',
            'issueDate' => $circular->issue_date ?? '',
            'content' => $circular->content ?? '',
            'attachments' => $circular->attachments->map(fn (CircularAttachment $att) => [
                'id' => $att->id,
                'name' => $att->original_name,
                'size' => $att->file_size,
                'type' => $att->mime_type,
                'url' => "/principal/planning-governance/circulars-regulations/attachments/{$att->id}/download",
            ])->values()->all(),
            'createdAt' => $circular->created_at?->format('Y-m-d'),
        ];
    }
}
