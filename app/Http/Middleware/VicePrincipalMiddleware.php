<?php

namespace App\Http\Middleware;

use App\Services\SchoolAccessService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class VicePrincipalMiddleware
{
    public function __construct(private readonly SchoolAccessService $schoolAccess)
    {
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || ! $request->user()->isVicePrincipal()) {
            abort(403, 'غير مصرح لك بالدخول إلى لوحة تحكم وكيل المدرسة.');
        }

        $access = $this->schoolAccess->check($request->user());

        if (! $access['allowed']) {
            $message = $access['message'];

            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => $message], 403);
            }

            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors(['email' => $message]);
        }

        return $next($request);
    }
}
