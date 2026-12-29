<?php

namespace App\Http\Controllers\Guard;

use App\Enums\VisitorLogStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Guard\StoreVisitorLogRequest;
use App\Models\SchoolVisitorLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GuardPortalController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Guard/Dashboard', [
            'schoolName' => $user->school?->name ?? '',
            'profile' => [
                'name' => $user->name,
                'unified_staff_number' => $user->unified_staff_number ?? '—',
            ],
        ]);
    }

    public function visitors(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $logs = SchoolVisitorLog::where('school_id', $schoolId)
            ->latest('checked_in_at')
            ->limit(100)
            ->get()
            ->map(fn (SchoolVisitorLog $v) => $this->formatVisitor($v));

        return response()->json([
            'visitors' => $logs,
            'stats' => [
                'inside_now' => $logs->where('status', VisitorLogStatus::CHECKED_IN->value)->count(),
                'today_total' => SchoolVisitorLog::where('school_id', $schoolId)
                    ->whereDate('checked_in_at', now()->toDateString())
                    ->count(),
            ],
        ]);
    }

    public function checkIn(StoreVisitorLogRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $badge = 'VIS-' . strtoupper(Str::random(5));
        $log = SchoolVisitorLog::create([
            ...$v,
            'school_id' => $user->school_id,
            'badge_code' => $badge,
            'status' => VisitorLogStatus::CHECKED_IN,
            'checked_in_at' => now(),
            'recorded_by' => $user->id,
        ]);

        return response()->json([
            'message' => "تم تسجيل دخول الزائر ({$log->visitor_name}) وإصدار تصريح رقم {$badge}.",
            'visitor' => $this->formatVisitor($log),
        ], 201);
    }

    public function checkOut(Request $request, SchoolVisitorLog $visitorLog): JsonResponse
    {
        if ((int) $visitorLog->school_id !== (int) $request->user()->school_id) {
            abort(403);
        }

        $visitorLog->update([
            'status' => VisitorLogStatus::CHECKED_OUT,
            'checked_out_at' => now(),
        ]);

        return response()->json([
            'message' => "تم تسجيل خروج الزائر ({$visitorLog->visitor_name}) بنجاح.",
            'visitor' => $this->formatVisitor($visitorLog->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatVisitor(SchoolVisitorLog $v): array
    {
        return [
            'id' => $v->id,
            'visitor_name' => $v->visitor_name,
            'national_id' => $v->national_id ?? '',
            'phone' => $v->phone ?? '',
            'visitor_type' => $v->visitor_type,
            'purpose' => $v->purpose,
            'host_person' => $v->host_person ?? '',
            'badge_code' => $v->badge_code ?? '',
            'status' => $v->status->value,
            'status_label' => $v->status->label(),
            'checked_in_at' => $v->checked_in_at?->format('Y-m-d H:i') ?? '',
            'checked_out_at' => $v->checked_out_at?->format('Y-m-d H:i') ?? '',
        ];
    }
}
