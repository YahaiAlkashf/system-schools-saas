<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\SaveOwnerSignatureRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SignatureController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('SuperAdmin/Signature', [
            'signatureData' => $request->user()->signature_data,
            'ownerName' => $request->user()->name,
        ]);
    }

    public function update(SaveOwnerSignatureRequest $request): JsonResponse
    {
        $v = $request->validated();

        $request->user()->update(['signature_data' => $v['signature_data']]);

        return response()->json([
            'message' => 'تم حفظ توقيع المالك بنجاح وسيظهر تلقائياً في العقود.',
            'signature_data' => $v['signature_data'],
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $request->user()->update(['signature_data' => null]);

        return response()->json(['message' => 'تم حذف التوقيع.']);
    }
}
