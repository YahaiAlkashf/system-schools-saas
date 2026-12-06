<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\DocumentationChannel;
use App\Enums\FormConfidentiality;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\VicePrincipal\SaveFormRecordRequest;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Services\FormHeaderService;
use App\Services\SchoolFormRecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FormRecordController extends Controller
{
    public function __construct(
        private readonly SchoolFormRecordService $records,
        private readonly FormHeaderService $headers,
    ) {
    }

    /**
     * A menu page whose forms are listed by the front-end catalog (pageKey).
     */
    public function page(Request $request, string $pageKey): Response
    {
        return $this->render($request, ['pageKey' => $pageKey, 'formKey' => null]);
    }

    /**
     * One single form, opened from the dashboard shortcuts.
     */
    public function form(Request $request, string $formKey): Response
    {
        abort_unless(SchoolFormKey::tryFrom($formKey), 404);

        return $this->render($request, ['pageKey' => null, 'formKey' => $formKey]);
    }

    public function index(Request $request): JsonResponse
    {
        $baseQuery = SchoolFormRecord::query()->where('school_id', $request->user()->school_id);

        $formKey = trim((string) $request->input('form_key', ''));
        if ($key = SchoolFormKey::tryFrom($formKey)) {
            $baseQuery->where('form_key', $key->value);
        }

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'issued' => (clone $baseQuery)->where('status', SchoolFormStatus::ISSUED->value)->count(),
            'draft' => (clone $baseQuery)->whereIn('status', [
                SchoolFormStatus::DRAFT->value,
                SchoolFormStatus::IN_PROGRESS->value,
            ])->count(),
        ];

        if ($status = SchoolFormStatus::tryFrom((string) $request->input('status', ''))) {
            $baseQuery->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $baseQuery->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('form_code', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhere('reference', 'like', "%{$search}%");
            });
        }

        $records = $baseQuery->latest()->get()->map(fn (SchoolFormRecord $record) => [
            ...$this->records->serialize($record),
            'is_mine' => $record->created_by === $request->user()->id,
            'can_edit' => $this->canEdit($request->user(), $record),
        ])->map(function (array $row) {
            unset($row['payload'], $row['header_meta']);

            return $row;
        })->values();

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function peopleOptions(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $staff = User::query()
            ->select(['id', 'name', 'role'])
            ->where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::ADMIN_STAFF->value,
                UserRole::TEACHER->value,
            ])
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'role' => $u->role instanceof UserRole ? $u->role->label() : (string) $u->role,
            ])
            ->values();

        $students = Student::query()
            ->select(['id', 'name', 'classroom', 'parent_phone'])
            ->where('school_id', $schoolId)
            ->orderBy('name')
            ->get()
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'classroom' => $s->classroom ?? '',
                'parent_phone' => $s->parent_phone ?? '',
            ])
            ->values();

        return response()->json([
            'staff' => $staff,
            'students' => $students,
        ]);
    }

    public function show(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);

        return response()->json([
            'record' => [
                ...$this->records->serialize($schoolFormRecord),
                'can_edit' => $this->canEdit($request->user(), $schoolFormRecord),
            ],
        ]);
    }

    public function store(SaveFormRecordRequest $request): JsonResponse
    {
        $record = $this->records->save($request->user(), $request->validated());

        return response()->json([
            'message' => 'تم حفظ الاستمارة كمسودة بنجاح.',
            'record' => $this->records->serialize($record),
        ], 201);
    }

    public function update(SaveFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->ensureEditable($request->user(), $schoolFormRecord);

        $record = $this->records->save($request->user(), $request->validated(), $schoolFormRecord);

        return response()->json([
            'message' => 'تم تحديث المسودة بنجاح.',
            'record' => $this->records->serialize($record),
        ]);
    }

    public function destroy(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);
        $this->ensureEditable($request->user(), $schoolFormRecord);

        $schoolFormRecord->delete();

        return response()->json([
            'message' => 'تم حذف السجل بنجاح.',
        ]);
    }

    /**
     * The vice principal edits or deletes only the records he created, and only while they are
     * still drafts, in progress, or returned for changes.
     */
    private function canEdit(User $user, SchoolFormRecord $record): bool
    {
        return $record->school_id === $user->school_id
            && $record->created_by === $user->id
            && $record->status->isEditable();
    }

    private function ensureEditable(User $user, SchoolFormRecord $record): void
    {
        if (! $this->canEdit($user, $record)) {
            abort(403, 'لا يمكنك تعديل هذا السجل: إما أنه لم يُنشأ بواسطتك أو أنه خرج من مرحلة المسودة.');
        }
    }

    private function authorizeSchool(Request $request, SchoolFormRecord $record): void
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }
    }

    /**
     * @param  array<string, string|null>  $props
     */
    private function render(Request $request, array $props): Response
    {
        $school = $request->user()->school;

        return Inertia::render('VicePrincipal/Forms', [
            ...$props,
            'apiBase' => '/vice-principal/forms-api',
            'headerDefaults' => $this->headers->defaults($school),
            'confidentialityOptions' => FormConfidentiality::options(),
            'channelOptions' => DocumentationChannel::options(),
        ]);
    }
}
