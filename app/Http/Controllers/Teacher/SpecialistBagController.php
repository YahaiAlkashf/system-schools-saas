<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\StaffTypeCode;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreSpecialistRecordRequest;
use App\Models\SchoolBagRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SpecialistBagController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $staffType = $user->staff_type_code instanceof StaffTypeCode ? $user->staff_type_code : StaffTypeCode::T;
        $toolkit = $staffType->defaultToolkitKey();

        return Inertia::render('Teacher/SpecialistBag', [
            'schoolName' => $user->school?->name ?? '',
            'staffType' => [
                'code' => $staffType->value,
                'label' => $staffType->label(),
                'bag_id' => $toolkit->officialCode(),
                'bag_label' => $toolkit->label(),
                'bag_description' => $toolkit->description(),
            ],
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $user = $request->user();
        $staffType = $user->staff_type_code instanceof StaffTypeCode ? $user->staff_type_code : StaffTypeCode::T;
        $bagId = $staffType->defaultToolkitKey()->officialCode();

        $records = SchoolBagRecord::where('school_id', $user->school_id)
            ->where('bag_id', $bagId)
            ->where('created_by', $user->id)
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn (SchoolBagRecord $r) => [
                'id' => $r->id,
                'record_code' => $r->record_code,
                'record_title' => $r->record_title,
                'record_date' => $r->record_date?->toDateString() ?? '',
                'status' => $r->status,
                'summary' => $r->summary ?? '',
                'notes' => $r->notes ?? '',
            ]);

        return response()->json(['records' => $records]);
    }

    public function store(StoreSpecialistRecordRequest $request): JsonResponse
    {
        $user = $request->user();
        $staffType = $user->staff_type_code instanceof StaffTypeCode ? $user->staff_type_code : StaffTypeCode::T;
        $bagId = $staffType->defaultToolkitKey()->officialCode();
        $v = $request->validated();

        $seq = SchoolBagRecord::where('school_id', $user->school_id)
            ->where('bag_id', $bagId)
            ->count() + 1;

        $record = SchoolBagRecord::create([
            'school_id' => $user->school_id,
            'bag_id' => $bagId,
            'subbag_id' => "{$bagId}-{$staffType->value}",
            'record_code' => "{$bagId}-{$staffType->value}-" . str_pad((string) $seq, 3, '0', STR_PAD_LEFT),
            'record_title' => $v['record_title'],
            'academic_year' => '1448هـ',
            'record_date' => $v['record_date'] ?? now()->toDateString(),
            'prepared_by' => $user->name,
            'status' => 'draft',
            'summary' => $v['summary'],
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم توثيق السجل في حقيبتك التخصصية بنجاح.',
            'record' => [
                'id' => $record->id,
                'record_code' => $record->record_code,
            ],
        ], 201);
    }

    public function destroy(Request $request, SchoolBagRecord $schoolBagRecord): JsonResponse
    {
        if ((int) $schoolBagRecord->school_id !== (int) $request->user()->school_id
            || (int) $schoolBagRecord->created_by !== (int) $request->user()->id) {
            abort(403);
        }

        $schoolBagRecord->delete();

        return response()->json(['message' => 'تم حذف السجل بنجاح.']);
    }
}
