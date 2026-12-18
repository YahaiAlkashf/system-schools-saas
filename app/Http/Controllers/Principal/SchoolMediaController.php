<?php

namespace App\Http\Controllers\Principal;

use App\Enums\MediaPostStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreMediaPostRequest;
use App\Models\SchoolMediaPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolMediaController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/SchoolMedia', [
            'schoolName' => $request->user()->school?->name ?? '',
            'statuses' => collect(MediaPostStatus::cases())->map(fn (MediaPostStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $rows = SchoolMediaPost::where('school_id', $request->user()->school_id)
            ->latest('publish_date')
            ->latest('id')
            ->get()
            ->map(fn (SchoolMediaPost $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'category' => $p->category,
                'channel' => $p->channel ?? '',
                'publish_date' => $p->publish_date?->toDateString(),
                'status' => $p->status->value,
                'status_label' => $p->status->label(),
                'content' => $p->content,
                'media_link' => $p->media_link ?? '',
                'coordinator_name' => $p->coordinator_name ?? '',
            ]);

        return response()->json([
            'posts' => $rows,
            'stats' => [
                'total' => $rows->count(),
                'published' => $rows->where('status', MediaPostStatus::PUBLISHED->value)->count(),
                'drafts' => $rows->where('status', MediaPostStatus::DRAFT->value)->count(),
            ],
        ]);
    }

    public function store(StoreMediaPostRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $post = SchoolMediaPost::create([
            'school_id' => $user->school_id,
            'title' => trim($v['title']),
            'category' => trim($v['category']),
            'channel' => $v['channel'] ?? null,
            'publish_date' => $v['publish_date'],
            'status' => $v['status'],
            'content' => trim($v['content']),
            'media_link' => $v['media_link'] ?? null,
            'coordinator_name' => $v['coordinator_name'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ الخبر والتغطية الإعلامية بنجاح.',
            'post' => ['id' => $post->id],
        ], 201);
    }

    public function destroy(Request $request, SchoolMediaPost $post): JsonResponse
    {
        if ($post->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $post->delete();

        return response()->json(['message' => 'تم حذف التغطية الإعلامية.']);
    }
}
