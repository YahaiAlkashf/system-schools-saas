<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class GuardMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || ! $request->user()->isGuard()) {
            abort(403, 'غير مصرح لك بالدخول إلى بوابة الحارس والأمن المدرسي.');
        }

        $school = $request->user()->loadMissing('school')->school;
        if ($school) {
            if ($school->isSubscriptionExpired() && $school->is_active) {
                $school->update(['is_active' => false]);
            }

            if (! $school->hasActiveAccess()) {
                $message = $school->expiredAccessMessage();

                if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                    return response()->json(['message' => $message], 403);
                }

                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()->route('login')->withErrors(['email' => $message]);
            }
        }

        return $next($request);
    }
}
