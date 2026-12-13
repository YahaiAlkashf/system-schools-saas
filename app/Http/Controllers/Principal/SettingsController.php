<?php

namespace App\Http\Controllers\Principal;

use App\Enums\EducationTrackType;
use App\Enums\SchoolSector;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\UpdateSchoolIdentityRequest;
use App\Http\Requests\Principal\UpdateSignatureRequest;
use App\Http\Requests\Principal\UpdateStampRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        return Inertia::render('Principal/Settings', [
            'school' => [
                'id' => $school->id,
                'name' => $school->name,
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
            ],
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

        $school->update([
            'education_track' => $v['education_track'],
            'sector' => $v['sector'],
            'brand_color' => $v['brand_color'] ?? SchoolSector::from($v['sector'])->defaultColor(),
            'ministry_code' => $v['ministry_code'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم تحديث هوية المدرسة ونوع التعليم والقطاع بنجاح.',
            'school' => [
                'education_track' => $school->education_track,
                'sector' => $school->sector,
                'brand_color' => $school->brand_color,
                'ministry_code' => $school->ministry_code,
            ],
        ]);
    }
}
