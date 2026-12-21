<?php

namespace App\Http\Controllers;

use App\Enums\AppLocale;
use App\Http\Requests\SwitchLocaleRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\App;

class LocaleController extends Controller
{
    public function update(SwitchLocaleRequest $request): RedirectResponse|JsonResponse
    {
        $locale = AppLocale::from($request->validated('locale'));

        $request->session()->put('app_locale', $locale->value);
        App::setLocale($locale->value);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'locale' => $locale->value,
                'dir' => $locale->dir(),
            ]);
        }

        return back();
    }
}
