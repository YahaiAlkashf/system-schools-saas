<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\UpdateToolkitPermissionRequest;
use App\Models\SchoolToolkitSetting;
use App\Models\User;
use App\Services\ToolkitPermissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ToolkitController extends Controller
{
    public function __construct(private readonly ToolkitPermissionService $service) {}

    public function index(Request $request): Response
    {
        $schoolId = (int) $request->user()->school_id;

        $staff = User::where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'role'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'role' => $u->role->value,
                'role_label' => $u->role->label(),
            ]);

        return Inertia::render('Principal/Toolkits', [
            'schoolName' => $request->user()->school?->name ?? '',
            'roles' => [
                ['value' => UserRole::VICE_PRINCIPAL->value, 'label' => 'وكلاء المدرسة'],
                ['value' => UserRole::COUNSELOR->value, 'label' => 'الموجهون الطلابيون'],
                ['value' => UserRole::TEACHER->value, 'label' => 'المعلمون'],
                ['value' => UserRole::ADMIN_STAFF->value, 'label' => 'الهيئة الإدارية'],
                ['value' => UserRole::STUDENT->value, 'label' => 'الطلاب'],
            ],
            'staff' => $staff,
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $toolkits = $this->service->getSchoolToolkits((int) $request->user()->school_id);

        return response()->json([
            'toolkits' => $toolkits,
            'stats' => [
                'total' => count($toolkits),
                'enabled' => collect($toolkits)->where('is_enabled', true)->count(),
                'disabled' => collect($toolkits)->where('is_enabled', false)->count(),
            ],
        ]);
    }

    public function update(UpdateToolkitPermissionRequest $request, string $toolkitKey): JsonResponse
    {
        $enum = SchoolToolkitKey::tryFrom($toolkitKey);
        if (! $enum) {
            abort(404, 'الحقيبة المطلوبة غير موجودة.');
        }

        $user = $request->user();
        $v = $request->validated();

        $allowedUserIds = User::where('school_id', $user->school_id)
            ->whereIn('id', $v['allowed_user_ids'] ?? [])
            ->pluck('id')
            ->all();

        SchoolToolkitSetting::updateOrCreate(
            [
                'school_id' => $user->school_id,
                'toolkit_key' => $enum->value,
            ],
            [
                'is_enabled' => (bool) $v['is_enabled'],
                'allowed_roles' => array_values(array_unique($v['allowed_roles'])),
                'allowed_user_ids' => $allowedUserIds,
                'updated_by' => $user->id,
            ]
        );

        return response()->json([
            'message' => "تم تحديث صلاحيات ({$enum->label()}) بنجاح.",
        ]);
    }

    public function resetDefaults(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        SchoolToolkitSetting::where('school_id', $schoolId)->delete();
        $this->service->forgetSchoolCache($schoolId);

        return response()->json([
            'message' => 'تمت استعادة الصلاحيات الافتراضية لجميع الحقائب التنظيمية الـ 12.',
        ]);
    }
}
