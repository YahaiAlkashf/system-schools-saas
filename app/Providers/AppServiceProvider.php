<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->scoped(\App\Services\ToolkitPermissionService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        $this->configureRateLimiting();
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('public-portal-read', fn (Request $request) => Limit::perMinute(40)->by($request->ip()));
        RateLimiter::for('public-portal-write', fn (Request $request) => Limit::perMinute(12)->by($request->ip()));
        RateLimiter::for('ai-generation', fn (Request $request) => Limit::perMinute(15)->by((string) ($request->user()?->id ?? $request->ip())));
        RateLimiter::for('data-export', fn (Request $request) => Limit::perMinutes(5, 3)->by((string) ($request->user()?->id ?? $request->ip())));
        RateLimiter::for('checkout', fn (Request $request) => Limit::perMinute(12)->by((string) ($request->user()?->id ?? $request->ip())));
        RateLimiter::for('auth-sensitive', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
    }
}
