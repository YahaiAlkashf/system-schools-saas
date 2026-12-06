<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\SignExternalLinkRequest;
use App\Services\FormSignatureLinkService;
use DomainException;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class SignatureLinkController extends Controller
{
    public function __construct(private readonly FormSignatureLinkService $links)
    {
    }

    /**
     * Public page opened from a shared link. It shows only the document title, the school and the
     * signer name, never the record content.
     */
    public function show(string $token): Response
    {
        $link = $this->links->findByToken($token);

        return Inertia::render('Public/ExternalSign', [
            'token' => $token,
            'link' => $link ? [
                'signer_name' => $link->signer_name,
                'signer_role' => $link->signer_role ?? '',
                'document_title' => $link->record?->title ?? '',
                'school_name' => $link->record?->school?->name ?? '',
                'expires_at' => $link->expires_at?->format('Y-m-d'),
                'state' => $link->stateLabel(),
                'is_usable' => $link->isUsable(),
            ] : null,
        ]);
    }

    public function sign(SignExternalLinkRequest $request, string $token): JsonResponse
    {
        $link = $this->links->findByToken($token);

        if (! $link) {
            return response()->json(['message' => 'رابط التوقيع غير صالح.'], 404);
        }

        try {
            $this->links->sign($link, $request->validated('signature_data'));
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json(['message' => 'تم حفظ توقيعك بنجاح. شكراً لك.']);
    }
}
