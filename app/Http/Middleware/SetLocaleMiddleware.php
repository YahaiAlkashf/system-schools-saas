<?php

namespace App\Http\Middleware;

use App\Enums\AppLocale;
use App\Enums\EducationType;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocaleMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $this->resolveLocale($request);
        App::setLocale($locale->value);

        return $next($request);
    }

    private function resolveLocale(Request $request): AppLocale
    {
        // 1. Explicit manual selection in session takes precedence
        $sessionLocale = $request->hasSession() ? $request->session()->get('app_locale') : null;
        if (is_string($sessionLocale) && ($resolved = AppLocale::tryFrom($sessionLocale))) {
            return $resolved;
        }

        // 2. International schools default to English (LTR)
        $user = $request->user();
        if ($user && $user->school_id) {
            $school = $user->school()->select(['id', 'education_type'])->first();
            $eduType = $school?->education_type;
            $isInternational = $eduType === EducationType::INTERNATIONAL
                || (is_string($eduType) && $eduType === EducationType::INTERNATIONAL->value);

            if ($isInternational) {
                return AppLocale::EN;
            }
        }

        // 3. Default platform language is Arabic (RTL)
        return AppLocale::AR;
    }
}
