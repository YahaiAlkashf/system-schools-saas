<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SchoolFormDepartment;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveCustomFormTemplateRequest;
use App\Models\CustomFormTemplate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomFormTemplateController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $query = CustomFormTemplate::query()
            ->where('school_id', $schoolId);

        if ($department = SchoolFormDepartment::tryFrom((string) $request->input('department', ''))) {
            $query->where('department', $department->value);
        }

        if ($section = trim((string) $request->input('section', ''))) {
            $query->where('section', $section);
        }

        if ($request->boolean('only_active', false)) {
            $query->where('is_active', true);
        }

        $templates = $query->latest()->get()->map(
            fn (CustomFormTemplate $template) => $template->toFormEngineSchema()
        )->values();

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'templates' => $templates,
            ]);
        }

        return Inertia::render('Principal/CustomForms', [
            'initialTemplates' => $templates,
        ]);
    }

    public function store(SaveCustomFormTemplateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $template = CustomFormTemplate::create([
            'school_id' => $request->user()->school_id,
            'created_by' => $request->user()->id,
            'title' => trim($validated['title']),
            'subtitle' => isset($validated['subtitle']) ? trim((string) $validated['subtitle']) : null,
            'department' => SchoolFormDepartment::from($validated['department']),
            'section' => trim($validated['section']),
            'icon' => $validated['icon'] ?? 'post_add',
            'is_confidential' => (bool) ($validated['is_confidential'] ?? false),
            'show_seal' => (bool) ($validated['show_seal'] ?? true),
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'schema_json' => $validated['schema_json'],
        ]);

        return response()->json([
            'message' => 'تم إنشاء وحفظ المسودة المخصصة بنجاح.',
            'template' => $template->toFormEngineSchema(),
        ], 201);
    }

    public function update(SaveCustomFormTemplateRequest $request, CustomFormTemplate $customFormTemplate): JsonResponse
    {
        $validated = $request->validated();

        $customFormTemplate->update([
            'title' => trim($validated['title']),
            'subtitle' => isset($validated['subtitle']) ? trim((string) $validated['subtitle']) : null,
            'department' => SchoolFormDepartment::from($validated['department']),
            'section' => trim($validated['section']),
            'icon' => $validated['icon'] ?? $customFormTemplate->icon,
            'is_confidential' => (bool) ($validated['is_confidential'] ?? false),
            'show_seal' => (bool) ($validated['show_seal'] ?? true),
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'schema_json' => $validated['schema_json'],
        ]);

        return response()->json([
            'message' => 'تم تحديث المسودة المخصصة بنجاح.',
            'template' => $customFormTemplate->fresh()->toFormEngineSchema(),
        ]);
    }

    public function destroy(Request $request, CustomFormTemplate $customFormTemplate): JsonResponse
    {
        if ($customFormTemplate->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه المسودة.');
        }

        $customFormTemplate->delete();

        return response()->json([
            'message' => 'تم حذف المسودة المخصصة بنجاح.',
        ]);
    }
}
