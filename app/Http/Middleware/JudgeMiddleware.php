<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JudgeMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isJudge()) {
            abort(403, 'هذه البوابة مخصصة لمحكمي برنامج مِدراك الوطني للتميز فقط.');
        }

        return $next($request);
    }
}
