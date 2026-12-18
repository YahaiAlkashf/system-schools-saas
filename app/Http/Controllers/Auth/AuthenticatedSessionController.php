<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();
        // Prevent cross-role stale intended URLs (e.g. logging in as a trial principal after super admin -> 403)
        $request->session()->forget('url.intended');

        if ($request->user()->isSuperAdmin()) {
            return redirect()->route('super-admin.dashboard');
        }

        if ($request->user()->isPrincipal()) {
            return redirect()->route('principal.dashboard');
        }

        if ($request->user()->isVicePrincipal()) {
            return redirect()->route('vice-principal.dashboard');
        }

        if ($request->user()->isCounselor()) {
            return redirect()->route('counselor.dashboard');
        }

        if ($request->user()->isAdminStaff()) {
            return redirect()->route('admin-staff.dashboard');
        }

        if ($request->user()->isStudent()) {
            return redirect()->route('student.dashboard');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
