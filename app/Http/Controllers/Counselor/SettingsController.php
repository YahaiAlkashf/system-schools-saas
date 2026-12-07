<?php

namespace App\Http\Controllers\Counselor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\UpdateSignatureRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        return Inertia::render('Counselor/Settings', [
            'signatureData' => $user->signature_data,
            'hasSchoolStamp' => (bool) $school?->official_stamp_path,
            'schoolName' => $school?->name ?? '',
        ]);
    }

    public function updateSignature(UpdateSignatureRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update([
            'signature_data' => $request->validated('signature_data'),
        ]);

        return response()->json([
            'message' => 'تم حفظ التوقيع اليدوي للموجّه الطلابي بنجاح.',
            'signature_data' => $user->signature_data,
        ]);
    }

    public function deleteSignature(Request $request): JsonResponse
    {
        $request->user()->update(['signature_data' => null]);

        return response()->json([
            'message' => 'تم مسح التوقيع اليدوي بنجاح.',
        ]);
    }
}
