<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AiBillingScope;
use App\Enums\AiToolType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\GenerateAiContentRequest;
use App\Models\SchoolAiGeneration;
use App\Services\AiGatewayService;
use App\Services\GeminiAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AiAssistantController extends Controller
{
    public function __construct(
        private readonly GeminiAiService $gemini,
        private readonly AiGatewayService $gateway
    ) {}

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
                'key_source' => $g->key_source ?? 'platform',
                'model_used' => $g->model_used,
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
        $route = $this->gateway->resolveRoute(
            $school,
            AiBillingScope::PLATFORM_WITH_SCHOOL_FALLBACK,
            (bool) $quota['exceeded']
        );

        if (! $route['allowed']) {
            return response()->json([
                'message' => $route['error_message'] ?: "بلغت المدرسة الحد الشهري المسموح لاستخدام الذكاء الاصطناعي ({$quota['limit']} طلباً لشهر {$quota['usage_month']}).",
                'error_code' => $route['error_code'],
                'quota' => $quota,
            ], 429);
        }

        $v = $request->validated();
        $gen = $this->gemini->generate(
            $school,
            $user->id,
            AiToolType::from($v['tool_type']),
            $v['title'],
            $v['details'],
            AiBillingScope::PLATFORM_WITH_SCHOOL_FALLBACK,
            $route
        );

        return response()->json([
            'message' => $gen->key_source === 'school'
                ? 'تم توليد المحتوى الذكي بنجاح باستخدام مفتاح الذكاء الاصطناعي الخاص بمدرستك.'
                : 'تم توليد المحتوى الذكي بنجاح.',
            'generation' => [
                'id' => $gen->id,
                'tool_type' => $gen->tool_type->value,
                'tool_label' => $gen->tool_type->label(),
                'title' => $gen->title,
                'output_text' => $gen->output_text,
                'tokens_used' => $gen->tokens_used,
                'provider_mode' => $gen->provider_mode,
                'key_source' => $gen->key_source ?? 'platform',
                'model_used' => $gen->model_used,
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
