<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AdminStaffMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || ! $request->user()->isAdminStaff()) {
            abort(403, 'غير مصرح لك بالدخول إلى لوحة تحكم المساعد الإداري.');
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
