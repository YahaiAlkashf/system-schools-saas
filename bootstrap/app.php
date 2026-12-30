<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $trustedProxies = env('TRUSTED_PROXIES', '*');
        $middleware->trustProxies(at: $trustedProxies === '*' ? '*' : array_filter(array_map('trim', explode(',', (string) $trustedProxies))));

        $middleware->web(append: [
            \App\Http\Middleware\SecurityHeadersMiddleware::class,
            \App\Http\Middleware\SetLocaleMiddleware::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'super_admin' => \App\Http\Middleware\SuperAdminMiddleware::class,
            'principal' => \App\Http\Middleware\PrincipalMiddleware::class,
            'vice_principal' => \App\Http\Middleware\VicePrincipalMiddleware::class,
            'counselor' => \App\Http\Middleware\CounselorMiddleware::class,
            'admin_staff' => \App\Http\Middleware\AdminStaffMiddleware::class,
            'teacher' => \App\Http\Middleware\TeacherMiddleware::class,
            'guard' => \App\Http\Middleware\GuardMiddleware::class,
            'student' => \App\Http\Middleware\StudentMiddleware::class,
            'parent' => \App\Http\Middleware\ParentMiddleware::class,
            'judge' => \App\Http\Middleware\JudgeMiddleware::class,
            'toolkit' => \App\Http\Middleware\EnforceToolkitPermission::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
