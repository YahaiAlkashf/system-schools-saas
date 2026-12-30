<?php

namespace App\Http\Middleware;

use App\Enums\AppLocale;
use App\Enums\ComplianceAgreementType;
use App\Enums\SchoolFormStatus;
use App\Enums\TeacherInquiryStatus;
use App\Models\ComplianceAcknowledgment;
use App\Models\SchoolFormRecord;
use App\Models\TeacherAbsenceInquiry;
use App\Services\ToolkitPermissionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /** @var array<string, bool> */
    private static array $tableExistsCache = [];

    /** @var array<string, array<string, mixed>> */
    private static array $translationsCache = [];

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

    private function hasTableCached(string $table): bool
    {
        if (! array_key_exists($table, self::$tableExistsCache)) {
            self::$tableExistsCache[$table] = Schema::hasTable($table);
        }

        return self::$tableExistsCache[$table];
    }

    /**
     * @return array<string, mixed>
     */
    private function loadTranslations(string $locale): array
    {
        if (isset(self::$translationsCache[$locale])) {
            return self::$translationsCache[$locale];
        }

        $langPath = lang_path("{$locale}.json");
        if (! is_file($langPath)) {
            return self::$translationsCache[$locale] = [];
        }

        $mtime = (int) @filemtime($langPath);
        $cacheKey = "app_translations:{$locale}:{$mtime}";

        $loaded = Cache::remember($cacheKey, now()->addHours(12), static function () use ($langPath): array {
            return json_decode((string) file_get_contents($langPath), true) ?: [];
        });

        return self::$translationsCache[$locale] = is_array($loaded) ? $loaded : [];
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('school:id,name,is_complex,ministry_code,stage,city,education_type,brand_color,is_active,is_trial,subscription_ends_at,official_stamp_path,calendar_region,updated_at');
        if ($user?->school && $this->hasTableCached('school_branches')) {
            $user->school->loadMissing('branches');
        }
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
        $schoolOptions = ($school && $this->hasTableCached('school_branches'))
            ? $school->getStampOptions()
            : ($school ? [[
                'key' => 'primary',
                'branch_id' => null,
                'name' => $school->name,
                'ministry_code' => $school->ministry_code ?? '',
                'is_primary' => true,
                'has_stamp' => $hasStamp,
                'stamp_url' => $hasStamp && $user->isPrincipal()
                    ? route('principal.settings.stamp', ['v' => $school->updated_at?->timestamp ?? 1])
                    : null,
                'stamp_data_uri' => $hasStamp ? $school->getOfficialStampDataUri() : null,
            ]] : []);
        $anyStampAvailable = $hasStamp || collect($schoolOptions)->contains(fn ($opt) => ! empty($opt['has_stamp']));

        $pendingApprovalsCount = 0;
        $returnedApprovalsCount = 0;

        if ($user && $user->school_id) {
            if ($user->isPrincipal()) {
                $pendingApprovalsCount = SchoolFormRecord::query()
                    ->where('school_id', $user->school_id)
                    ->where('status', SchoolFormStatus::PENDING_APPROVAL->value)
                    ->count();

                if ($this->hasTableCached('teacher_absence_inquiries')) {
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

                if ($user->isVicePrincipal() && $this->hasTableCached('teacher_absence_inquiries')) {
                    $returnedApprovalsCount += TeacherAbsenceInquiry::query()
                        ->where('school_id', $user->school_id)
                        ->where('status', TeacherInquiryStatus::RETURNED_TO_VP->value)
                        ->count();
                }
            }
        }

        $accessibleToolkits = [];
        if ($user && $this->hasTableCached('school_toolkit_settings')) {
            $accessibleToolkits = app(ToolkitPermissionService::class)->accessibleKeysForUser($user);
        }

        $unreadNotificationsCount = 0;
        if ($user && $this->hasTableCached('notifications')) {
            $unreadNotificationsCount = $user->unreadNotifications()->count();
        }

        $complianceAccepted = true;
        if ($user && $user->school_id && $this->hasTableCached('compliance_acknowledgments')) {
            $complianceAccepted = ComplianceAcknowledgment::query()
                ->where('user_id', $user->id)
                ->where('agreement_type', ComplianceAgreementType::FIRST_LOGIN_DISCLAIMER->value)
                ->where('version', ComplianceAcknowledgment::CURRENT_VERSION)
                ->exists();
        }

        $activeLocale = AppLocale::tryFrom(app()->getLocale()) ?? AppLocale::AR;
        $translations = $this->loadTranslations($activeLocale->value);

        return [
            ...parent::share($request),
            'locale' => $activeLocale->value,
            'dir' => $activeLocale->dir(),
            'translations' => $translations,
            'auth' => [
                'user' => $user,
                'accessibleToolkits' => $accessibleToolkits,
                'unreadNotificationsCount' => $unreadNotificationsCount,
                'compliance_accepted' => $complianceAccepted,
                'branding' => $user ? [
                    'brand_color' => $school?->brand_color ?: '#1B5E4B',
                    'midrak_logo_url' => '/images/brand/midrak-logo.jpg',
                    'moe_logo_url' => '/images/brand/moe-logo.jpeg',
                    'has_stamp' => $anyStampAvailable,
                    'stamp_url' => $hasStamp && $user->isPrincipal()
                        ? route('principal.settings.stamp', ['v' => $school->updated_at?->timestamp ?? 1])
                        : null,
                    'stamp_data_uri' => $hasStamp ? $school->getOfficialStampDataUri() : null,
                    'signature_data' => $user->signature_data,
                    'is_complex' => (bool) ($school?->is_complex),
                    'school_options' => $schoolOptions,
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
            'jitsi' => [
                'domain' => config('services.jitsi.domain', 'meet.jit.si'),
                'room_prefix' => config('services.jitsi.room_prefix', 'saad-school'),
            ],
        ];
    }
}
