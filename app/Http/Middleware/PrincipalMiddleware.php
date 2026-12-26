<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class PrincipalMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || ! $request->user()->isPrincipal()) {
            abort(403, 'غير مصرح لك بالدخول إلى لوحة تحكم مدير المدرسة.');
        }

        $school = $request->user()->loadMissing('school')->school;
        if ($school) {
            // Apply scheduled plan downgrade if its effective date has arrived
            $school->applyScheduledPlanIfDue();

            if ($school->isSubscriptionExpired() && $school->is_active) {
                $school->update(['is_active' => false]);
            }

            if (! $school->hasActiveAccess()) {
                // During the 42-day post-expiration grace window, keep the Principal logged in
                // and redirect to the dedicated data export & renewal portal (all other roles stay blocked).
                if ($school->isInDataExportGracePeriod()) {
                    if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                        return response()->json([
                            'message' => 'انتهى اشتراك المدرسة. يمكنك سحب بياناتك خلال فترة السماح (42 يوماً) أو تجديد الاشتراك.',
                            'redirect_url' => route('principal.subscription-expired.show'),
                        ], 403);
                    }

                    return redirect()->route('principal.subscription-expired.show');
                }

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
