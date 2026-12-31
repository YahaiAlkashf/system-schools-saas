<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AiProviderType;
use App\Enums\EducationTrackType;
use App\Enums\SchoolSector;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\UpdateSchoolIdentityRequest;
use App\Http\Requests\Principal\UpdateSignatureRequest;
use App\Http\Requests\Principal\UpdateStampRequest;
use App\Models\SchoolAiSetting;
use App\Models\SchoolBranch;
use App\Services\AiGatewayService;
use App\Services\SafeUrlValidator;
use App\Services\SchoolDataExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;
        $school?->loadMissing(['branches', 'aiSetting']);

        return Inertia::render('Principal/Settings', [
            'school' => $school ? [
                'id' => $school->id,
                'name' => $school->name,
                'is_complex' => (bool) $school->is_complex,
                'stage' => $school->stage,
                'education_track' => $school->education_track ?? EducationTrackType::PUBLIC->value,
                'sector' => $school->sector ?? SchoolSector::BOYS->value,
                'brand_color' => $school->brand_color ?? '#1B5E4B',
                'ministry_code' => $school->ministry_code ?? '',
                'city' => $school->city,
                'has_stamp' => (bool) $school->official_stamp_path,
                'stamp_url' => $school->official_stamp_path
                    ? route('principal.settings.stamp', ['v' => $school->updated_at?->timestamp ?? time()])
                    : null,
                'stamp_data_uri' => $school->getOfficialStampDataUri(),
                'branches' => $school->branches->map(fn (SchoolBranch $b) => $this->formatBranch($b))->values(),
            ] : [
                'id' => null,
                'name' => 'مدرسة غير مربوطة',
                'is_complex' => false,
                'stage' => '',
                'education_track' => EducationTrackType::PUBLIC->value,
                'sector' => SchoolSector::BOYS->value,
                'brand_color' => '#1B5E4B',
                'ministry_code' => '',
                'city' => '',
                'has_stamp' => false,
                'stamp_url' => null,
                'stamp_data_uri' => null,
                'branches' => [],
            ],
            'aiSetting' => $this->formatAiSetting($school?->aiSetting),
            'aiProviders' => AiProviderType::options(),
            'educationTracks' => collect(EducationTrackType::cases())->map(fn (EducationTrackType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'schoolSectors' => collect(SchoolSector::cases())->map(fn (SchoolSector $s) => [
                'value' => $s->value,
                'label' => $s->label(),
                'default_color' => $s->defaultColor(),
            ])->values(),
            'userSignature' => $user->signature_data,
        ]);
    }

    public function uploadStamp(UpdateStampRequest $request): JsonResponse
    {
        $school = $request->user()->school;

        if ($school->official_stamp_path && Storage::disk('local')->exists($school->official_stamp_path)) {
            Storage::disk('local')->delete($school->official_stamp_path);
        }

        $path = $request->file('stamp')->store("school-stamps/{$school->id}", 'local');

        $school->forceFill([
            'official_stamp_path' => $path,
        ])->save();

        return response()->json([
            'message' => 'تم حفظ الختم المدرسي الرسمي بنجاح.',
            'has_stamp' => true,
            'stamp_url' => route('principal.settings.stamp', ['v' => time()]),
            'stamp_data_uri' => $school->getOfficialStampDataUri(),
        ]);
    }

    public function deleteStamp(Request $request): JsonResponse
    {
        $school = $request->user()->school;

        if ($school->official_stamp_path && Storage::disk('local')->exists($school->official_stamp_path)) {
            Storage::disk('local')->delete($school->official_stamp_path);
        }

        $school->forceFill([
            'official_stamp_path' => null,
        ])->save();

        return response()->json([
            'message' => 'تم حذف الختم المدرسي.',
            'has_stamp' => false,
            'stamp_url' => null,
            'stamp_data_uri' => null,
        ]);
    }

    public function showStamp(Request $request): StreamedResponse
    {
        $school = $request->user()->school;

        if (! $school?->official_stamp_path || ! Storage::disk('local')->exists($school->official_stamp_path)) {
            abort(404);
        }

        return Storage::disk('local')->response($school->official_stamp_path);
    }

    public function updateSignature(UpdateSignatureRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->forceFill([
            'signature_data' => $request->validated('signature_data'),
        ])->save();

        return response()->json([
            'message' => 'تم حفظ التوقيع اليدوي بنجاح.',
            'signature_data' => $user->signature_data,
        ]);
    }

    public function deleteSignature(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->forceFill([
            'signature_data' => null,
        ])->save();

        return response()->json([
            'message' => 'تم حذف التوقيع اليدوي.',
            'signature_data' => null,
        ]);
    }

    public function updateIdentity(UpdateSchoolIdentityRequest $request): JsonResponse
    {
        $school = $request->user()->school;
        $v = $request->validated();

        // Core school identity fields are read-only for Principal; only brand_color is persisted here.
        $school->update([
            'brand_color' => $v['brand_color'],
        ]);

        return response()->json([
            'message' => 'تم حفظ لون هوية المدرسة وتطبيقه على جميع منسوبي المدرسة بنجاح.',
            'school' => [
                'name' => $school->name,
                'city' => $school->city,
                'stage' => $school->stage,
                'is_complex' => (bool) $school->is_complex,
                'education_track' => $school->education_track,
                'sector' => $school->sector,
                'brand_color' => $school->brand_color,
                'ministry_code' => $school->ministry_code ?? '',
            ],
        ]);
    }

    public function storeBranch(Request $request): JsonResponse
    {
        $school = $request->user()->school;

        $v = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
        ], [
            'name.required' => 'اسم المدرسة الفرعية مطلوب.',
        ]);

        if (! $school->is_complex) {
            $school->update(['is_complex' => true]);
        }

        $nextOrder = ((int) $school->branches()->max('sort_order')) + 1;

        $branch = $school->branches()->create([
            'name' => trim($v['name']),
            'ministry_code' => ! empty($v['ministry_code']) ? trim((string) $v['ministry_code']) : null,
            'sort_order' => $nextOrder,
        ]);

        return response()->json([
            'message' => 'تم إضافة المدرسة إلى المجمع بنجاح.',
            'branch' => $this->formatBranch($branch),
        ], 201);
    }

    public function updateBranch(Request $request, SchoolBranch $branch): JsonResponse
    {
        $school = $request->user()->school;
        abort_unless($branch->school_id === $school->id, 403, 'غير مصرح لك بتعديل هذه المدرسة.');

        $v = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
        ], [
            'name.required' => 'اسم المدرسة الفرعية مطلوب.',
        ]);

        $branch->update([
            'name' => trim($v['name']),
            'ministry_code' => ! empty($v['ministry_code']) ? trim((string) $v['ministry_code']) : null,
        ]);

        return response()->json([
            'message' => 'تم تحديث بيانات المدرسة بنجاح.',
            'branch' => $this->formatBranch($branch->fresh()),
        ]);
    }

    public function deleteBranch(Request $request, SchoolBranch $branch): JsonResponse
    {
        $school = $request->user()->school;
        abort_unless($branch->school_id === $school->id, 403, 'غير مصرح لك بحذف هذه المدرسة.');

        if ($branch->official_stamp_path && Storage::disk('local')->exists($branch->official_stamp_path)) {
            Storage::disk('local')->delete($branch->official_stamp_path);
        }

        $branch->delete();

        return response()->json([
            'message' => 'تم حذف المدرسة من المجمع بنجاح.',
        ]);
    }

    public function uploadBranchStamp(UpdateStampRequest $request, SchoolBranch $branch): JsonResponse
    {
        $school = $request->user()->school;
        abort_unless($branch->school_id === $school->id, 403, 'غير مصرح لك برفع ختم لهذه المدرسة.');

        if ($branch->official_stamp_path && Storage::disk('local')->exists($branch->official_stamp_path)) {
            Storage::disk('local')->delete($branch->official_stamp_path);
        }

        $path = $request->file('stamp')->store("school-stamps/{$school->id}/branches/{$branch->id}", 'local');

        $branch->forceFill([
            'official_stamp_path' => $path,
        ])->save();

        return response()->json([
            'message' => 'تم حفظ الختم الرسمي للمدرسة بنجاح.',
            'branch' => $this->formatBranch($branch->fresh()),
        ]);
    }

    public function deleteBranchStamp(Request $request, SchoolBranch $branch): JsonResponse
    {
        $school = $request->user()->school;
        abort_unless($branch->school_id === $school->id, 403, 'غير مصرح لك بحذف ختم هذه المدرسة.');

        if ($branch->official_stamp_path && Storage::disk('local')->exists($branch->official_stamp_path)) {
            Storage::disk('local')->delete($branch->official_stamp_path);
        }

        $branch->forceFill([
            'official_stamp_path' => null,
        ])->save();

        return response()->json([
            'message' => 'تم حذف الختم الرسمي للمدرسة.',
            'branch' => $this->formatBranch($branch->fresh()),
        ]);
    }

    public function showBranchStamp(Request $request, SchoolBranch $branch): StreamedResponse
    {
        $school = $request->user()->school;
        abort_unless($branch->school_id === $school?->id, 403);

        if (! $branch->official_stamp_path || ! Storage::disk('local')->exists($branch->official_stamp_path)) {
            abort(404);
        }

        return Storage::disk('local')->response($branch->official_stamp_path);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatBranch(SchoolBranch $branch): array
    {
        return [
            'id' => $branch->id,
            'name' => $branch->name,
            'ministry_code' => $branch->ministry_code ?? '',
            'has_stamp' => (bool) $branch->official_stamp_path,
            'stamp_url' => $branch->official_stamp_path
                ? route('principal.settings.branches.stamp', [
                    'branch' => $branch->id,
                    'v' => $branch->updated_at?->timestamp ?? time(),
                ])
                : null,
            'stamp_data_uri' => $branch->getOfficialStampDataUri(),
        ];
    }

    public function updateAiSettings(Request $request): JsonResponse
    {
        $school = $request->user()->school;

        $v = $request->validate([
            'provider' => ['required', Rule::enum(AiProviderType::class)],
            'api_key' => ['nullable', 'string', 'max:500'],
            'model' => ['nullable', 'string', 'max:120'],
            'base_url' => ['nullable', 'url', 'max:500'],
            'is_enabled' => ['required', 'boolean'],
            'use_when_quota_exceeded' => ['required', 'boolean'],
        ], [
            'provider.required' => 'يرجى اختيار مزوّد الذكاء الاصطناعي.',
            'base_url.url' => 'يرجى إدخال رابط Base URL صالح يبدأ بـ https://.',
        ]);

        if (! empty($v['base_url'])) {
            $urlError = SafeUrlValidator::validate((string) $v['base_url']);
            if ($urlError !== null) {
                return response()->json([
                    'ok' => false,
                    'message' => $urlError,
                    'errors' => ['base_url' => [$urlError]],
                ], 422);
            }
        }

        $provider = AiProviderType::from($v['provider']);
        $setting = SchoolAiSetting::firstOrNew(['school_id' => $school->id]);

        $newKey = isset($v['api_key']) ? trim((string) $v['api_key']) : '';
        if ($newKey !== '') {
            $setting->api_key = $newKey;
        }

        if ($v['is_enabled'] && ! $setting->hasApiKey()) {
            return response()->json([
                'message' => 'يرجى إدخال مفتاح API قبل تفعيل الربط الخاص بالمدرسة.',
                'errors' => ['api_key' => ['مفتاح API مطلوب للتفعيل.']],
            ], 422);
        }

        if ($provider->requiresBaseUrl() && empty($v['base_url'])) {
            return response()->json([
                'message' => 'يرجى إدخال رابط Base URL للمزوّد المتوافق مع OpenAI.',
                'errors' => ['base_url' => ['رابط Base URL مطلوب لهذا المزوّد.']],
            ], 422);
        }

        $setting->provider = $provider;
        $setting->model = ! empty($v['model']) ? trim((string) $v['model']) : $provider->defaultModel();
        $setting->base_url = ! empty($v['base_url']) ? rtrim(trim((string) $v['base_url']), '/') : null;
        $setting->is_enabled = (bool) $v['is_enabled'];
        $setting->use_when_quota_exceeded = (bool) $v['use_when_quota_exceeded'];
        $setting->save();

        return response()->json([
            'message' => 'تم حفظ إعدادات الذكاء الاصطناعي الخاصة بالمدرسة بنجاح.',
            'aiSetting' => $this->formatAiSetting($setting->fresh()),
        ]);
    }

    public function testAiConnection(Request $request, AiGatewayService $gateway): JsonResponse
    {
        $school = $request->user()->school;

        $v = $request->validate([
            'provider' => ['required', Rule::enum(AiProviderType::class)],
            'api_key' => ['nullable', 'string', 'max:500'],
            'model' => ['nullable', 'string', 'max:120'],
            'base_url' => ['nullable', 'url', 'max:500'],
        ]);

        if (! empty($v['base_url'])) {
            $urlError = SafeUrlValidator::validate((string) $v['base_url']);
            if ($urlError !== null) {
                return response()->json([
                    'ok' => false,
                    'message' => $urlError,
                    'errors' => ['base_url' => [$urlError]],
                ], 422);
            }
        }

        $provider = AiProviderType::from($v['provider']);
        $setting = $school->aiSetting;
        $apiKey = trim((string) ($v['api_key'] ?? ''));
        if ($apiKey === '' && $setting?->hasApiKey()) {
            $apiKey = (string) $setting->api_key;
        }

        if ($apiKey === '') {
            return response()->json([
                'ok' => false,
                'message' => 'يرجى إدخال مفتاح API أولاً لإجراء اختبار الاتصال.',
            ], 422);
        }

        $result = $gateway->testConnection(
            $provider,
            $apiKey,
            $v['model'] ?? null,
            $v['base_url'] ?? null
        );

        if ($setting) {
            $setting->forceFill([
                'last_tested_at' => now(),
                'last_test_status' => $result['ok'] ? 'ok' : 'failed',
                'last_test_message' => mb_substr($result['message'], 0, 480),
            ])->save();
        }

        return response()->json([
            'ok' => $result['ok'],
            'message' => $result['message'],
            'aiSetting' => $this->formatAiSetting($setting?->fresh()),
        ], $result['ok'] ? 200 : 422);
    }

    public function deleteAiKey(Request $request): JsonResponse
    {
        $school = $request->user()->school;
        $setting = $school->aiSetting;

        if ($setting) {
            $setting->update([
                'api_key' => null,
                'is_enabled' => false,
                'last_test_status' => null,
                'last_test_message' => null,
            ]);
        }

        return response()->json([
            'message' => 'تم حذف مفتاح الذكاء الاصطناعي الخاص بالمدرسة.',
            'aiSetting' => $this->formatAiSetting($setting?->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatAiSetting(?SchoolAiSetting $setting): array
    {
        $provider = $setting?->provider instanceof AiProviderType
            ? $setting->provider
            : AiProviderType::GEMINI;

        return [
            'provider' => $provider->value,
            'model' => $setting?->model ?: $provider->defaultModel(),
            'base_url' => $setting?->base_url ?? '',
            'has_api_key' => (bool) $setting?->hasApiKey(),
            'masked_api_key' => $setting?->maskedApiKey(),
            'is_enabled' => (bool) ($setting?->is_enabled ?? false),
            'use_when_quota_exceeded' => (bool) ($setting?->use_when_quota_exceeded ?? true),
            'last_tested_at' => $setting?->last_tested_at?->format('Y-m-d H:i'),
            'last_test_status' => $setting?->last_test_status,
            'last_test_message' => $setting?->last_test_message,
        ];
    }

    public function exportSchoolData(Request $request, SchoolDataExportService $exporter): BinaryFileResponse|\Illuminate\Http\RedirectResponse
    {
        $school = $request->user()->school;
        if (! $school) {
            return redirect()
                ->route('principal.settings.index')
                ->with('error', 'هذا الحساب غير مربوط بمدرسة حالياً؛ يرجى ربط الحساب بمدرسة من لوحة مالك المنصة أولاً.');
        }

        $zipPath = $exporter->buildZipArchive($school);
        $filename = "midrak-school-{$school->id}-full-export-" . now()->format('Y-m-d') . '.zip';

        return response()->download($zipPath, $filename, [
            'Content-Type' => 'application/zip',
        ])->deleteFileAfterSend(true);
    }
}
