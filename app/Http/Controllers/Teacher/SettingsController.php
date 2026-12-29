<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\UpdateTeacherSignatureRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Teacher/Settings', [
            'schoolName' => $user->school?->name ?? '',
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? '',
                'unified_staff_number' => $user->unified_staff_number ?? '—',
                'signature_data' => $user->signature_data,
            ],
        ]);
    }

    public function updateSignature(UpdateTeacherSignatureRequest $request): JsonResponse
    {
        $request->user()->update([
            'signature_data' => $request->validated()['signature_data'],
        ]);

        return response()->json(['message' => 'تم حفظ التوقيع الإلكتروني بنجاح.']);
    }

    public function deleteSignature(Request $request): JsonResponse
    {
        $request->user()->update(['signature_data' => null]);

        return response()->json(['message' => 'تم حذف التوقيع الإلكتروني.']);
    }
}
