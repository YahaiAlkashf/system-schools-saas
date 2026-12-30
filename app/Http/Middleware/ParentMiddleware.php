<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ParentMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isParent()) {
            abort(403, 'هذه البوابة مخصصة لأولياء الأمور فقط.');
        }

        if (! $user->school_id || ! $user->school || ! $user->school->is_active) {
            abort(403, 'حساب المدرسة غير نشط حالياً.');
        }

        return $next($request);
    }
}
