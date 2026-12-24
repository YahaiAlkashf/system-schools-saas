<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $items = $user->notifications()
            ->latest()
            ->limit(25)
            ->get()
            ->map(fn ($n) => [
                'id' => $n->id,
                'type' => $n->data['type'] ?? 'general',
                'type_label' => $n->data['type_label'] ?? null,
                'title' => $n->data['title'] ?? 'إشعار جديد',
                'body' => $n->data['body'] ?? '',
                'url' => $n->data['url'] ?? '/dashboard',
                'read_at' => $n->read_at?->toIso8601String(),
                'created_at' => $n->created_at?->diffForHumans(),
            ]);

        return response()->json([
            'unread_count' => $user->unreadNotifications()->count(),
            'notifications' => $items,
        ]);
    }

    public function markRead(Request $request, string $id): JsonResponse
    {
        $notif = $request->user()->notifications()->where('id', $id)->first();
        $notif?->markAsRead();

        return response()->json([
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['unread_count' => 0]);
    }
}
