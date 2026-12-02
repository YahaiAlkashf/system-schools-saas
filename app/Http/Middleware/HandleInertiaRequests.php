<?php

namespace App\Http\Middleware;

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
        $user = $request->user()?->loadMissing('school:id,name,stage,city,is_active,is_trial,subscription_ends_at,official_stamp_path,calendar_region');
        $school = $user?->school;
        $hasStamp = (bool) ($school?->official_stamp_path);

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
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
