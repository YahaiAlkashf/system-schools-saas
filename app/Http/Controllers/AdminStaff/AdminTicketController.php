<?php

namespace App\Http\Controllers\AdminStaff;

use App\Enums\AdminTicketCategory;
use App\Enums\AdminTicketPriority;
use App\Enums\AdminTicketStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminStaff\StoreAdminTicketRequest;
use App\Http\Requests\AdminStaff\UpdateAdminTicketRequest;
use App\Models\AdminTicket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminTicketController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('AdminStaff/Tickets');
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = AdminTicket::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'in_progress' => (clone $baseQuery)->where('status', AdminTicketStatus::IN_PROGRESS->value)->count(),
            'overdue' => (clone $baseQuery)->where('status', AdminTicketStatus::OVERDUE->value)->count(),
            'closed' => (clone $baseQuery)->where('status', AdminTicketStatus::CLOSED->value)->count(),
            'emergency' => (clone $baseQuery)
                ->where('priority', AdminTicketPriority::EMERGENCY->value)
                ->where('status', '!=', AdminTicketStatus::CLOSED->value)
                ->count(),
        ];

        $query = (clone $baseQuery)->with('creator:id,name');

        if ($status = AdminTicketStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($category = AdminTicketCategory::tryFrom((string) $request->input('category', ''))) {
            $query->where('category', $category->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('ticket_number', 'like', "%{$search}%")
                    ->orWhere('target_entity', 'like', "%{$search}%")
                    ->orWhere('reference_no', 'like', "%{$search}%");
            });
        }

        $tickets = $query
            ->orderByRaw("CASE WHEN status = 'overdue' THEN 0 WHEN status = 'in_progress' THEN 1 ELSE 2 END")
            ->orderByRaw("CASE WHEN priority = 'emergency' THEN 0 WHEN priority = 'urgent' THEN 1 ELSE 2 END")
            ->latest('reported_at')
            ->latest('id')
            ->get()
            ->map(fn (AdminTicket $t) => [
                'id' => $t->id,
                'ticket_number' => $t->ticket_number,
                'category' => $t->category->value,
                'category_label' => $t->category->label(),
                'priority' => $t->priority->value,
                'priority_label' => $t->priority->label(),
                'status' => $t->status->value,
                'status_label' => $t->status->label(),
                'target_entity' => $t->target_entity ?? '',
                'reference_no' => $t->reference_no ?? '',
                'title' => $t->title,
                'details' => $t->details ?? '',
                'resolution_notes' => $t->resolution_notes ?? '',
                'reported_at' => $t->reported_at?->toDateString(),
                'closed_at' => $t->closed_at?->toDateString(),
                'creator_name' => $t->creator?->name ?? '',
            ]);

        return response()->json([
            'tickets' => $tickets,
            'counts' => $counts,
        ]);
    }

    public function store(StoreAdminTicketRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $nextSeq = AdminTicket::withTrashed()->where('school_id', $user->school_id)->count() + 1;
        $ticketNumber = sprintf('TK-%s-%03d', now()->format('Y'), $nextSeq);

        $ticket = AdminTicket::create([
            'school_id' => $user->school_id,
            'created_by' => $user->id,
            'ticket_number' => $ticketNumber,
            'category' => $validated['category'],
            'priority' => $validated['priority'],
            'status' => AdminTicketStatus::IN_PROGRESS,
            'target_entity' => $validated['target_entity'] ?? null,
            'reference_no' => $validated['reference_no'] ?? null,
            'title' => trim($validated['title']),
            'details' => $validated['details'] ?? null,
            'reported_at' => $validated['reported_at'] ?? now()->toDateString(),
        ]);

        return response()->json([
            'message' => 'تم تسجيل البلاغ في السجل بنجاح.',
            'ticket' => [
                'id' => $ticket->id,
                'ticket_number' => $ticket->ticket_number,
                'status' => $ticket->status->value,
                'status_label' => $ticket->status->label(),
            ],
        ], 201);
    }

    public function update(UpdateAdminTicketRequest $request, AdminTicket $adminTicket): JsonResponse
    {
        $validated = $request->validated();

        if (isset($validated['status'])) {
            if ($validated['status'] === AdminTicketStatus::CLOSED->value && ! $adminTicket->closed_at) {
                $validated['closed_at'] = now()->toDateString();
            } elseif ($validated['status'] !== AdminTicketStatus::CLOSED->value) {
                $validated['closed_at'] = null;
            }
        }

        $adminTicket->update($validated);
        $adminTicket->refresh();

        return response()->json([
            'message' => 'تم تحديث حالة البلاغ بنجاح.',
            'ticket' => [
                'id' => $adminTicket->id,
                'status' => $adminTicket->status->value,
                'status_label' => $adminTicket->status->label(),
                'closed_at' => $adminTicket->closed_at?->toDateString(),
            ],
        ]);
    }

    public function destroy(Request $request, AdminTicket $adminTicket): JsonResponse
    {
        if ($adminTicket->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا البلاغ.');
        }

        $adminTicket->delete();

        return response()->json([
            'message' => 'تم حذف البلاغ بنجاح.',
        ]);
    }
}
