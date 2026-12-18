<?php

namespace App\Http\Middleware;

use App\Services\ToolkitPermissionService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnforceToolkitPermission
{
    public function __construct(private readonly ToolkitPermissionService $service) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user || $user->isSuperAdmin() || ! $user->school_id) {
            return $next($request);
        }

        $toolkit = $this->service->resolveToolkitByPath($request->path());
        if ($toolkit !== null) {
            $eval = $this->service->evaluateAccess($user, $toolkit);
            if (! $eval['allowed']) {
                abort(403, $eval['reason'] ?? 'غير مصرح لك بالوصول إلى هذه الحقيبة.');
            }
        }

        return $next($request);
    }
}
