<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AiToolType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\GenerateAiContentRequest;
use App\Models\SchoolAiGeneration;
use App\Services\GeminiAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AiAssistantController extends Controller
{
    public function __construct(private readonly GeminiAiService $gemini) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Principal/AiAssistant', [
            'schoolName' => $request->user()->school?->name ?? '',
            'geminiConfigured' => $this->gemini->isConfigured(),
            'geminiModel' => config('services.gemini.model', 'gemini-2.5-flash'),
            'tools' => collect(AiToolType::cases())->map(fn (AiToolType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $school = $request->user()->school;
        $quota = $this->gemini->getQuotaSummary($school);

        $generations = SchoolAiGeneration::where('school_id', $school->id)
            ->latest('id')
            ->limit(40)
            ->get()
            ->map(fn (SchoolAiGeneration $g) => [
                'id' => $g->id,
                'tool_type' => $g->tool_type->value,
                'tool_label' => $g->tool_type->label(),
                'title' => $g->title,
                'prompt_summary' => $g->prompt_summary ?? '',
                'output_text' => $g->output_text,
                'tokens_used' => $g->tokens_used,
                'provider_mode' => $g->provider_mode,
                'created_at' => $g->created_at?->format('Y-m-d H:i'),
            ]);

        return response()->json([
            'quota' => $quota,
            'generations' => $generations,
        ]);
    }

    public function generate(GenerateAiContentRequest $request): JsonResponse
    {
        $user = $request->user();
        $school = $user->school;
        $quota = $this->gemini->getQuotaSummary($school);

        if ($quota['exceeded']) {
            return response()->json([
                'message' => "بلغت المدرسة الحد الشهري المسموح لاستخدام الذكاء الاصطناعي ({$quota['limit']} طلباً لشهر {$quota['usage_month']}). يرجى الترقية لباقة أعلى أو التواصل مع إدارة المنصة.",
                'quota' => $quota,
            ], 429);
        }

        $v = $request->validated();
        $gen = $this->gemini->generate(
            $school,
            $user->id,
            AiToolType::from($v['tool_type']),
            $v['title'],
            $v['details']
        );

        return response()->json([
            'message' => 'تم توليد المحتوى الذكي بنجاح.',
            'generation' => [
                'id' => $gen->id,
                'tool_type' => $gen->tool_type->value,
                'tool_label' => $gen->tool_type->label(),
                'title' => $gen->title,
                'output_text' => $gen->output_text,
                'tokens_used' => $gen->tokens_used,
                'provider_mode' => $gen->provider_mode,
                'created_at' => $gen->created_at?->format('Y-m-d H:i'),
            ],
            'quota' => $this->gemini->getQuotaSummary($school),
        ], 201);
    }

    public function destroy(Request $request, SchoolAiGeneration $generation): JsonResponse
    {
        if ($generation->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا التوليد.');
        }

        $generation->delete();

        return response()->json(['message' => 'تم حذف السجل بنجاح.']);
    }
}
