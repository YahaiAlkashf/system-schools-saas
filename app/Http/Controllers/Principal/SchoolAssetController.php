<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AssetCategory;
use App\Enums\AssetCondition;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreSchoolAssetRequest;
use App\Http\Requests\Principal\UpdateSchoolAssetRequest;
use App\Models\SchoolAsset;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolAssetController extends Controller
{
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $staff = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Principal/SchoolAssets', [
            'schoolName' => $request->user()->school?->name ?? '',
            'staff' => $staff,
            'categories' => collect(AssetCategory::cases())->map(fn (AssetCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'conditions' => collect(AssetCondition::cases())->map(fn (AssetCondition $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
        ]);
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = SchoolAsset::where('school_id', $schoolId);

        $allAssets = (clone $baseQuery)->get();
        $stats = [
            'total_items' => $allAssets->count(),
            'total_quantity' => (int) $allAssets->sum('quantity'),
            'total_value' => round((float) $allAssets->sum(fn (SchoolAsset $a) => $a->quantity * (float) $a->unit_value), 2),
            'needs_maintenance' => $allAssets->where('condition', AssetCondition::NEEDS_MAINTENANCE)->count(),
            'damaged' => $allAssets->where('condition', AssetCondition::DAMAGED_RETURN)->count(),
        ];

        $query = (clone $baseQuery)->with('custodian:id,name');

        if ($category = AssetCategory::tryFrom((string) $request->input('category', ''))) {
            $query->where('category', $category->value);
        }

        if ($condition = AssetCondition::tryFrom((string) $request->input('condition', ''))) {
            $query->where('condition', $condition->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('asset_tag', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            });
        }

        $assets = $query->latest('id')->get()->map(fn (SchoolAsset $a) => [
            'id' => $a->id,
            'asset_tag' => $a->asset_tag,
            'name' => $a->name,
            'category' => $a->category->value,
            'category_label' => $a->category->label(),
            'serial_number' => $a->serial_number ?? '',
            'condition' => $a->condition->value,
            'condition_label' => $a->condition->label(),
            'quantity' => $a->quantity,
            'unit_value' => (float) $a->unit_value,
            'total_value' => round($a->quantity * (float) $a->unit_value, 2),
            'location' => $a->location ?? '',
            'custodian_user_id' => $a->custodian_user_id,
            'custodian_name' => $a->custodian?->name ?? '',
            'acquired_at' => $a->acquired_at?->toDateString(),
            'notes' => $a->notes ?? '',
        ]);

        return response()->json([
            'assets' => $assets,
            'stats' => $stats,
        ]);
    }

    public function store(StoreSchoolAssetRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $seq = SchoolAsset::withTrashed()->where('school_id', $user->school_id)->count() + 1;
        $assetTag = sprintf('AST-%d-%s-%04d', $user->school_id, now()->format('Y'), $seq);

        $asset = SchoolAsset::create([
            'school_id' => $user->school_id,
            'asset_tag' => $assetTag,
            'name' => trim($v['name']),
            'category' => $v['category'],
            'serial_number' => $v['serial_number'] ?? null,
            'condition' => $v['condition'],
            'quantity' => (int) $v['quantity'],
            'unit_value' => $v['unit_value'] ?? 0,
            'location' => $v['location'] ?? null,
            'custodian_user_id' => $v['custodian_user_id'] ?? null,
            'acquired_at' => $v['acquired_at'] ?? now()->toDateString(),
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل الأصل وإصدار بطاقة Asset Tag / QR بنجاح.',
            'asset' => [
                'id' => $asset->id,
                'asset_tag' => $asset->asset_tag,
            ],
        ], 201);
    }

    public function update(UpdateSchoolAssetRequest $request, SchoolAsset $asset): JsonResponse
    {
        $asset->update($request->validated());

        return response()->json([
            'message' => 'تم تحديث بيانات الأصل والعهدة بنجاح.',
            'asset' => [
                'id' => $asset->id,
                'condition' => $asset->fresh()->condition->value,
                'condition_label' => $asset->fresh()->condition->label(),
            ],
        ]);
    }

    public function destroy(Request $request, SchoolAsset $asset): JsonResponse
    {
        if ($asset->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الأصل.');
        }

        $asset->delete();

        return response()->json([
            'message' => 'تم حذف الأصل من سجل الجرد بنجاح.',
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $schoolId = $request->user()->school_id;
        $rows = SchoolAsset::with('custodian:id,name')
            ->where('school_id', $schoolId)
            ->latest('id')
            ->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'رمز الأصل (Asset Tag)',
                'اسم الصنف / الأصل',
                'التصنيف',
                'الرقم التسلسلي',
                'الكمية',
                'القيمة التقديرية',
                'الحالة الفنية',
                'الموقع / الغرفة',
                'المستلم (العهدة)',
                'تاريخ الإضافة',
            ]);

            foreach ($rows as $a) {
                fputcsv($out, [
                    $a->asset_tag,
                    $a->name,
                    $a->category->label(),
                    $a->serial_number ?? '',
                    $a->quantity,
                    $a->unit_value,
                    $a->condition->label(),
                    $a->location ?? '',
                    $a->custodian?->name ?? '',
                    $a->acquired_at?->toDateString() ?? '',
                ]);
            }

            fclose($out);
        }, 'school-assets-inventory-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
