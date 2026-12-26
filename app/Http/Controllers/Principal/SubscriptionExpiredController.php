<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\SchoolFormRecord;
use App\Models\SchoolMeetingSession;
use App\Models\SchoolTrainingWorkshop;
use App\Services\SchoolDataExportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SubscriptionExpiredController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isPrincipal() || ! $user->school_id) {
            abort(403, 'هذه الصفحة مخصصة لمدير المدرسة فقط.');
        }

        $school = $user->school()->with('subscriptionPlan')->firstOrFail();

        if ($school->hasActiveAccess()) {
            return redirect()->route('principal.dashboard');
        }

        if (! $school->isInDataExportGracePeriod()) {
            return redirect()->route('login')->withErrors([
                'email' => 'انتهت فترة السماح (42 يوماً) لسحب البيانات. يرجى التواصل مع إدارة المنصة.',
            ]);
        }

        return Inertia::render('Principal/SubscriptionExpired', [
            'school' => [
                'id' => $school->id,
                'name' => $school->name,
                'plan_name' => $school->subscriptionPlan?->name ?? ($school->subscription_plan_snapshot['name'] ?? 'الباقة السابقة'),
                'expired_at' => $school->subscription_ends_at?->toDateString() ?? $school->trial_ends_at?->toDateString(),
                'grace_ends_at' => $school->gracePeriodEndsAt()?->toDateString(),
                'grace_days_total' => School::DATA_EXPORT_GRACE_DAYS,
                'grace_days_remaining' => $school->gracePeriodDaysRemaining(),
            ],
            'counts' => [
                'students' => $school->students()->count(),
                'staff' => $school->users()->count(),
                'forms' => SchoolFormRecord::where('school_id', $school->id)->count(),
                'meetings' => SchoolMeetingSession::where('school_id', $school->id)->count(),
                'trainings' => SchoolTrainingWorkshop::where('school_id', $school->id)->count(),
            ],
        ]);
    }

    public function exportData(Request $request, SchoolDataExportService $exporter): BinaryFileResponse
    {
        $user = $request->user();
        if (! $user || ! $user->isPrincipal() || ! $user->school_id) {
            abort(403, 'غير مصرح لك بسحب بيانات هذه المدرسة.');
        }

        $school = $user->school()->firstOrFail();

        if ($school->data_purged_at !== null || (! $school->hasActiveAccess() && ! $school->isInDataExportGracePeriod())) {
            abort(403, 'انتهت مهلة سحب البيانات لهذه المدرسة.');
        }

        $zipPath = $exporter->buildZipArchive($school);
        $filename = "school-{$school->id}-backup-" . now()->format('Y-m-d') . '.zip';

        return response()->download($zipPath, $filename, [
            'Content-Type' => 'application/zip',
        ])->deleteFileAfterSend(true);
    }
}
