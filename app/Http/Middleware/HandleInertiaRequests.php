<?php

namespace App\Http\Middleware;

use App\Enums\VpTrack;
use Illuminate\Http\Request;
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
        $user = $request->user()?->loadMissing('school:id,name,stage,city,education_department_name,is_active,is_trial,subscription_ends_at,official_stamp_path,calendar_region');

        if ($user?->isVicePrincipal()) {
            $user->loadMissing('vicePrincipal');
        }

        $school = $user?->school;
        $hasStamp = (bool) ($school?->official_stamp_path);

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'vp_track' => $user?->isVicePrincipal() ? $user->vicePrincipal?->vp_track?->value : null,
                'vp_track_label' => $user?->isVicePrincipal()
                    ? ($user->vicePrincipal?->vp_track?->title() ?? VpTrack::GENERAL->title())
                    : null,
                'branding' => $user ? [
                    'has_stamp' => $hasStamp,
                    'stamp_url' => $hasStamp && $user->isPrincipal()
                        ? route('principal.settings.stamp', ['v' => $school->updated_at?->timestamp ?? 1])
                        : null,
                    'stamp_data_uri' => $hasStamp ? $school->getOfficialStampDataUri() : null,
                    'signature_data' => $user->signature_data,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
