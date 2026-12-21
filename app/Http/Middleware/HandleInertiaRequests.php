<?php

namespace App\Http\Middleware;

use App\Enums\AppLocale;
use App\Enums\SchoolFormStatus;
use App\Enums\TeacherInquiryStatus;
use App\Models\SchoolFormRecord;
use App\Models\TeacherAbsenceInquiry;
use App\Services\ToolkitPermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('school:id,name,stage,city,education_type,is_active,is_trial,subscription_ends_at,official_stamp_path,calendar_region');
        if ($user?->isVicePrincipal()) {
            $user->loadMissing('vicePrincipal:id,user_id,vp_track');
        }
        if ($user?->isCounselor()) {
            $user->loadMissing('counselor:id,user_id,specialty,assigned_grades');
        }
        if ($user?->isAdminStaff()) {
            $user->loadMissing('administrativeStaff:id,user_id,job_title,department');
        }
        $school = $user?->school;
        $hasStamp = (bool) ($school?->official_stamp_path);

        $pendingApprovalsCount = 0;
        $returnedApprovalsCount = 0;

        if ($user && $user->school_id) {
            if ($user->isPrincipal()) {
                $pendingApprovalsCount = SchoolFormRecord::query()
                    ->where('school_id', $user->school_id)
                    ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
                    ->count();

                if (Schema::hasTable('teacher_absence_inquiries')) {
                    $pendingApprovalsCount += TeacherAbsenceInquiry::query()
                        ->where('school_id', $user->school_id)
                        ->where('status', TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL->value)
                        ->count();
                }
            } elseif ($user->isVicePrincipal() || $user->isCounselor() || $user->isAdminStaff()) {
                $returnedApprovalsCount = SchoolFormRecord::query()
                    ->where('school_id', $user->school_id)
                    ->where(function ($q) use ($user) {
                        $q->where('created_by', $user->id)
                            ->orWhere('submitted_by', $user->id);
                    })
                    ->where('status', SchoolFormStatus::RETURNED->value)
                    ->count();

                if ($user->isVicePrincipal() && Schema::hasTable('teacher_absence_inquiries')) {
                    $returnedApprovalsCount += TeacherAbsenceInquiry::query()
                        ->where('school_id', $user->school_id)
                        ->where('status', TeacherInquiryStatus::RETURNED_TO_VP->value)
                        ->count();
                }
            }
        }

        $accessibleToolkits = [];
        if ($user && Schema::hasTable('school_toolkit_settings')) {
            $accessibleToolkits = app(ToolkitPermissionService::class)->accessibleKeysForUser($user);
        }

        $unreadSuperAdminNotifications = 0;
        if ($user && $user->isSuperAdmin() && Schema::hasTable('notifications')) {
            $unreadSuperAdminNotifications = $user->unreadNotifications()->count();
        }

        $activeLocale = AppLocale::tryFrom(app()->getLocale()) ?? AppLocale::AR;
        $langPath = lang_path("{$activeLocale->value}.json");
        $translations = is_file($langPath) ? (json_decode((string) file_get_contents($langPath), true) ?: []) : [];

        return [
            ...parent::share($request),
            'locale' => $activeLocale->value,
            'dir' => $activeLocale->dir(),
            'translations' => $translations,
            'auth' => [
                'user' => $user,
                'accessibleToolkits' => $accessibleToolkits,
                'unreadNotificationsCount' => $unreadSuperAdminNotifications,
                'branding' => $user ? [
                    'has_stamp' => $hasStamp,
                    'stamp_url' => $hasStamp && $user->isPrincipal()
                        ? route('principal.settings.stamp', ['v' => $school->updated_at?->timestamp ?? 1])
                        : null,
                    'stamp_data_uri' => $hasStamp ? $school->getOfficialStampDataUri() : null,
                    'signature_data' => $user->signature_data,
                ] : null,
            ],
            'notifications' => [
                'pending_approvals_count' => $pendingApprovalsCount,
                'returned_approvals_count' => $returnedApprovalsCount,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
