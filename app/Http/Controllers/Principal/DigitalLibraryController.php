<?php

namespace App\Http\Controllers\Principal;

use App\Enums\LibraryResourceType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreDigitalResourceRequest;
use App\Models\SchoolDigitalResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DigitalLibraryController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/DigitalLibrary', [
            'schoolName' => $request->user()->school?->name ?? '',
            'resourceTypes' => collect(LibraryResourceType::cases())->map(fn (LibraryResourceType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $query = SchoolDigitalResource::where('school_id', $request->user()->school_id);

        if ($type = LibraryResourceType::tryFrom((string) $request->input('resource_type', ''))) {
            $query->where('resource_type', $type->value);
        }
        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhere('grade_name', 'like', "%{$search}%");
            });
        }

        $rows = $query->latest('id')->get()->map(fn (SchoolDigitalResource $r) => [
            'id' => $r->id,
            'title' => $r->title,
            'resource_type' => $r->resource_type->value,
            'resource_type_label' => $r->resource_type->label(),
            'subject_name' => $r->subject_name,
            'grade_name' => $r->grade_name ?? '',
            'description' => $r->description ?? '',
            'file_url' => $r->file_path ? Storage::disk('public')->url($r->file_path) : null,
            'external_url' => $r->external_url ?? '',
            'downloads_count' => $r->downloads_count,
            'created_at' => $r->created_at?->toDateString(),
        ]);

        return response()->json([
            'resources' => $rows,
            'stats' => [
                'total_resources' => $rows->count(),
                'total_downloads' => (int) $rows->sum('downloads_count'),
            ],
        ]);
    }

    public function store(StoreDigitalResourceRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store("digital-library/{$user->school_id}", 'public');
        }

        $res = SchoolDigitalResource::create([
            'school_id' => $user->school_id,
            'title' => trim($v['title']),
            'resource_type' => $v['resource_type'],
            'subject_name' => trim($v['subject_name']),
            'grade_name' => $v['grade_name'] ?? null,
            'description' => $v['description'] ?? null,
            'file_path' => $filePath,
            'external_url' => $v['external_url'] ?? null,
            'uploaded_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم رفع المورد المعرفي إلى المكتبة الرقمية بنجاح.',
            'resource' => ['id' => $res->id],
        ], 201);
    }

    public function trackDownload(Request $request, SchoolDigitalResource $resource): JsonResponse
    {
        if ($resource->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $resource->increment('downloads_count');

        return response()->json(['downloads_count' => $resource->fresh()->downloads_count]);
    }

    public function destroy(Request $request, SchoolDigitalResource $resource): JsonResponse
    {
        if ($resource->school_id !== $request->user()->school_id) {
            abort(403);
        }
        if ($resource->file_path) {
            Storage::disk('public')->delete($resource->file_path);
        }
        $resource->delete();

        return response()->json(['message' => 'تم حذف المورد من المكتبة الرقمية.']);
    }
}
