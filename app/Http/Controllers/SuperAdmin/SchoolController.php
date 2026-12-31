<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\EducationType;
use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\PreviewSchoolContractRequest;
use App\Http\Requests\SuperAdmin\StoreSchoolRequest;
use App\Http\Requests\SuperAdmin\StoreSchoolWizardRequest;
use App\Http\Requests\SuperAdmin\UpdateSchoolRequest;
use App\Models\School;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Services\ContractTemplateService;
use App\Services\PlanPricingCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolController extends Controller
{
    /**
     * Display a listing of schools (Inertia or JSON for Axios).
     */
    public function index(Request $request): Response|JsonResponse
    {
        $query = School::query()->with('branches')->withCount([
            'users',
            'students',
            'teachers',
            'vicePrincipals',
            'counselors',
            'administrativeStaff',
        ]);

        // Multi-field search
        if ($search = $request->input('search')) {
            $cleanCode = preg_replace('/[^0-9]/', '', $search);

            $query->where(function ($q) use ($search, $cleanCode) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('stage', 'like', "%{$search}%");

                if (! empty($cleanCode)) {
                    $q->orWhere('id', (int) $cleanCode);
                }
            });
        }

        // Filter by status (active/inactive)
        if ($request->has('status') && $request->input('status') !== 'all') {
            $isActive = $request->input('status') === 'active';
            $query->where('is_active', $isActive);
        }

        // Filter by education_type (government/private/international)
        if ($eduType = $request->input('education_type')) {
            if ($eduType !== 'all' && EducationType::tryFrom($eduType)) {
                $query->where('education_type', $eduType);
            }
        }

        $perPage = (int) $request->input('per_page', 10);
        $paginator = $query->latest()->paginate($perPage)->withQueryString();

        $formattedItems = collect($paginator->items())->map(function ($school) {
            $totalAccounts = (int) ($school->users_count + $school->students_count);

            return [
                'id' => $school->id,
                'code' => '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
                'name' => $school->name,
                'ministry_code' => $school->ministry_code ?? '',
                'is_complex' => (bool) $school->is_complex,
                'branches' => $school->branches->map(fn ($b) => [
                    'id' => $b->id,
                    'name' => $b->name,
                    'ministry_code' => $b->ministry_code ?? '',
                ])->values(),
                'initial' => mb_substr($school->name, 0, 1, 'UTF-8'),
                'stage' => $school->stage ?? 'مجمع كامل',
                'education_type' => $school->education_type?->value ?? (string) $school->education_type,
                'education_type_label' => $school->educationTypeLabel(),
                'pending_payment_activation' => (bool) $school->pending_payment_activation,
                'city' => $school->city ?? 'الرياض',
                'is_active' => (bool) $school->is_active,
                'is_trial' => (bool) $school->is_trial,
                'subscription_price' => $school->subscription_price !== null ? (float) $school->subscription_price : null,
                'subscription_ends_at' => $school->subscription_ends_at?->toDateString(),
                'days_remaining' => $school->daysRemaining(),
                'subscription_status' => $school->subscriptionStatus(),
                'status' => $school->is_active ? 'active' : 'inactive',
                'statusLabel' => $school->is_active ? 'نشطة' : 'معلقة',
                'accounts' => $totalAccounts,
                'users_count' => (int) $school->users_count,
                'students_count' => (int) $school->students_count,
                'teachers_count' => (int) $school->teachers_count,
                'joinDate' => $school->created_at ? $school->created_at->translatedFormat('d F Y') : '—',
                'joinDateIso' => $school->created_at ? $school->created_at->format('Y-m-d') : null,
                'joinAgo' => $school->created_at ? $school->created_at->diffForHumans() : '',
            ];
        });

        $stats = [
            'total_schools' => School::count(),
            'active_schools' => School::where('is_active', true)->count(),
            'inactive_schools' => School::where('is_active', false)->count(),
            'total_users' => User::whereNotNull('school_id')->count(),
        ];

        $schoolsData = [
            'data' => $formattedItems,
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
        ];

        if ($request->wantsJson()) {
            return response()->json([
                'schools' => $schoolsData,
                'stats' => $stats,
            ]);
        }

        return Inertia::render('SuperAdmin/Schools', [
            'initialSchools' => $schoolsData,
            'filters' => $request->only(['search', 'status', 'education_type']),
            'stats' => $stats,
            'educationTypes' => EducationType::options(),
            'activePlans' => SubscriptionPlan::where('is_active', true)->orderBy('id')->get()->map(function (SubscriptionPlan $p) {
                $snap = PlanPricingCalculator::buildPlanSnapshot($p);
                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'billing_cycle' => $snap['billing_cycle'],
                    'billing_cycle_label' => $snap['billing_cycle_label'],
                    'max_students' => $snap['max_students'],
                    'ai_monthly_limit' => $snap['ai_monthly_limit'],
                    'toolkits_count' => $snap['toolkits_count'],
                    'price_before_discount' => $snap['price_before_discount'],
                    'discount_percent' => $snap['discount_percent'],
                    'discount_amount' => $snap['discount_amount'],
                    'net_amount' => $snap['net_amount'],
                    'vat_enabled' => $snap['vat_enabled'],
                    'vat_rate' => $snap['vat_rate'],
                    'vat_amount' => $snap['vat_amount'],
                    'gross_amount' => $snap['gross_amount'],
                    'custom_features' => $snap['custom_features'],
                ];
            })->values(),
        ]);
    }

    /**
     * Store a newly created school in storage.
     */
    public function store(StoreSchoolRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $school = DB::transaction(function () use ($validated, $request) {
            $isComplex = $request->boolean('is_complex', false);
            $school = School::create([
                'name' => $validated['name'],
                'ministry_code' => ! empty($validated['ministry_code']) ? trim((string) $validated['ministry_code']) : null,
                'is_complex' => $isComplex,
                'education_type' => $validated['education_type'],
                'stage' => $validated['stage'] ?? 'مجمع كامل',
                'city' => $validated['city'] ?? 'الرياض',
                'is_active' => $request->boolean('is_active', true),
            ]);

            if ($isComplex && ! empty($validated['branches'])) {
                $this->syncSchoolBranches($school, $validated['branches']);
            }

            // If an admin email was provided, create a principal user for this school
            if (! empty($validated['admin_email'])) {
                User::create([
                    'school_id' => $school->id,
                    'name' => 'مدير ' . $school->name,
                    'email' => $validated['admin_email'],
                    'password' => Hash::make('12345678'),
                    'role' => UserRole::PRINCIPAL,
                ]);
            }

            return $school;
        });

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم إنشاء المدرسة بنجاح.',
                'school' => $school,
            ], 201);
        }

        return redirect()->back()->with('success', 'تم إنشاء المدرسة بنجاح.');
    }

    /**
     * Display the specified school with its staff counts.
     */
    public function show(Request $request, School $school): Response|JsonResponse
    {
        $roleCounts = [
            'principal' => $school->users()->where('role', UserRole::PRINCIPAL->value)->count(),
            'teacher' => $school->users()->where('role', UserRole::TEACHER->value)->count(),
            'vice_principal' => $school->users()->where('role', UserRole::VICE_PRINCIPAL->value)->count(),
            'counselor' => $school->users()->where('role', UserRole::COUNSELOR->value)->count(),
            'admin_staff' => $school->users()->where('role', UserRole::ADMIN_STAFF->value)->count(),
            'student' => $school->students()->count(),
        ];

        $schoolData = [
            'id' => $school->id,
            'code' => '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
            'name' => $school->name,
            'initial' => mb_substr($school->name, 0, 1, 'UTF-8'),
            'stage' => $school->stage ?? 'مجمع كامل',
            'education_type' => $school->education_type?->value ?? (string) $school->education_type,
            'education_type_label' => $school->educationTypeLabel(),
            'plan_snapshot' => $school->subscription_plan_snapshot,
            'pending_payment_activation' => (bool) $school->pending_payment_activation,
            'city' => $school->city ?? 'الرياض',
            'is_active' => (bool) $school->is_active,
            'statusLabel' => $school->is_active ? 'نشطة' : 'معلقة',
            'joinDate' => $school->created_at ? $school->created_at->translatedFormat('d F Y') : '—',
        ];

        if ($request->wantsJson()) {
            $users = $school->users()
                ->with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
                ->latest()
                ->paginate(10);

            return response()->json([
                'school' => $schoolData,
                'roleCounts' => $roleCounts,
                'users' => $users,
            ]);
        }

        return Inertia::render('SuperAdmin/SchoolDetails', [
            'school' => $schoolData,
            'initialRoleCounts' => $roleCounts,
        ]);
    }

    /**
     * Update the specified school in storage.
     */
    public function update(UpdateSchoolRequest $request, School $school): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $isComplex = $request->has('is_complex') ? $request->boolean('is_complex') : (bool) $school->is_complex;

        $school->update([
            'name' => $validated['name'],
            'ministry_code' => array_key_exists('ministry_code', $validated)
                ? (! empty($validated['ministry_code']) ? trim((string) $validated['ministry_code']) : null)
                : $school->ministry_code,
            'is_complex' => $isComplex,
            'education_type' => $validated['education_type'] ?? ($school->education_type?->value ?? 'government'),
            'stage' => $validated['stage'] ?? $school->stage,
            'city' => $validated['city'] ?? $school->city,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $school->is_active,
        ]);

        if ($request->has('branches')) {
            if ($isComplex) {
                $this->syncSchoolBranches($school, $validated['branches'] ?? []);
            } else {
                $school->branches()->delete();
            }
        }

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم تحديث بيانات المدرسة بنجاح.',
                'school' => $school,
            ]);
        }

        return redirect()->back()->with('success', 'تم تحديث بيانات المدرسة بنجاح.');
    }

    /**
     * Toggle the active status of the school.
     */
    public function toggleStatus(Request $request, School $school): RedirectResponse|JsonResponse
    {
        $school->update([
            'is_active' => ! $school->is_active,
        ]);

        $statusText = $school->is_active ? 'تفعيل' : 'تعطيل';

        if ($request->wantsJson()) {
            return response()->json([
                'message' => "تم {$statusText} المدرسة بنجاح.",
                'school' => $school,
            ]);
        }

        return redirect()->back()->with('success', "تم {$statusText} المدرسة بنجاح.");
    }

    /**
     * Remove the specified school from storage.
     */
    public function destroy(Request $request, School $school): RedirectResponse|JsonResponse
    {
        $school->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'تم حذف المدرسة وجميع بياناتها بنجاح.',
            ]);
        }

        return redirect()->back()->with('success', 'تم حذف المدرسة وجميع بياناتها بنجاح.');
    }

    /**
     * Export schools list to Excel / CSV format with UTF-8 BOM.
     */
    public function export(): StreamedResponse
    {
        $schools = School::withCount(['users', 'students', 'teachers'])->latest()->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="schools_export_' . date('Y-m-d') . '.csv"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($schools) {
            $handle = fopen('php://output', 'w');
            // Write UTF-8 BOM so Excel opens Arabic properly
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['كود المدرسة', 'اسم المدرسة', 'نوع التعليم', 'المرحلة', 'المدينة', 'الحالة', 'عدد المستخدمين', 'عدد المعلمين', 'عدد الطلاب', 'تاريخ الإضافة']);

            foreach ($schools as $school) {
                fputcsv($handle, [
                    '#SCH-' . str_pad($school->id, 4, '0', STR_PAD_LEFT),
                    $school->name,
                    $school->educationTypeLabel(),
                    $school->stage ?? 'مجمع كامل',
                    $school->city ?? 'الرياض',
                    $school->is_active ? 'نشطة' : 'معلقة',
                    $school->users_count + $school->students_count,
                    $school->teachers_count,
                    $school->students_count,
                    $school->created_at ? $school->created_at->format('Y-m-d') : '',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Step 3 of School Wizard: Preview frozen contract text with current template & variables.
     */
    public function previewContract(PreviewSchoolContractRequest $request, ContractTemplateService $contractService): JsonResponse
    {
        $v = $request->validated();

        $plan = SubscriptionPlan::findOrFail($v['subscription_plan_id']);
        $snapshot = PlanPricingCalculator::buildPlanSnapshot($plan);
        $eduLabel = EducationType::from($v['education_type'])->label();
        $template = $contractService->getDefaultTemplate();

        $rendered = $contractService->renderBody($template->body, [
            'name' => trim($v['name']),
            'education_type_label' => $eduLabel,
            'stage' => $v['stage'] ?: 'مجمع كامل',
            'city' => $v['city'] ?: 'الرياض',
            'principal_name' => $v['principal_name'] ?: 'مدير ' . trim($v['name']),
            'principal_email' => $v['principal_email'] ?: '',
        ], $snapshot);

        return response()->json([
            'rendered_body' => $rendered,
            'plan_snapshot' => $snapshot,
            'education_type_label' => $eduLabel,
        ]);
    }

    /**
     * Step 4 of School Wizard: Create school, principal, frozen plan snapshot & frozen contract with signing token.
     */
    public function storeWizard(StoreSchoolWizardRequest $request, ContractTemplateService $contractService): JsonResponse
    {
        $v = $request->validated();

        // Support either Email OR National ID (with Arabic-Indic digit normalization)
        $rawIdentifier = trim((string) $v['principal_email']);
        $normalizedIdentifier = strtr($rawIdentifier, [
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
            '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
        ]);
        $isEmail = (bool) filter_var($normalizedIdentifier, FILTER_VALIDATE_EMAIL);
        $principalEmail = $isEmail ? $normalizedIdentifier : "principal.{$normalizedIdentifier}@midrak.local";
        $principalNationalId = $isEmail ? null : $normalizedIdentifier;

        if (User::where('email', $principalEmail)->exists()) {
            return response()->json([
                'message' => 'بريد مدير المدرسة مسجل مسبقاً.',
                'errors' => ['principal_email' => ['بريد مدير المدرسة مسجل مسبقاً.']],
            ], 422);
        }
        if ($principalNationalId && User::where('national_id', $principalNationalId)->exists()) {
            return response()->json([
                'message' => 'رقم هوية مدير المدرسة مسجل مسبقاً.',
                'errors' => ['principal_email' => ['رقم هوية مدير المدرسة مسجل مسبقاً.']],
            ], 422);
        }

        $plan = SubscriptionPlan::findOrFail($v['subscription_plan_id']);
        $autoActivate = $request->boolean('auto_activate_on_sign', true);

        [$school, $contract] = DB::transaction(function () use ($v, $plan, $autoActivate, $request, $contractService, $principalEmail, $principalNationalId) {
            $isComplex = $request->boolean('is_complex', false);
            $school = School::create([
                'name' => trim($v['name']),
                'ministry_code' => ! empty($v['ministry_code']) ? trim((string) $v['ministry_code']) : null,
                'is_complex' => $isComplex,
                'education_type' => $v['education_type'],
                'stage' => ! empty($v['stage']) ? trim($v['stage']) : 'مجمع كامل',
                'city' => ! empty($v['city']) ? trim($v['city']) : 'الرياض',
                'is_active' => false,
                'pending_payment_activation' => false,
                'subscription_plan_id' => $plan->id,
            ]);

            if ($isComplex && ! empty($v['branches'])) {
                $this->syncSchoolBranches($school, $v['branches']);
            }

            $snapshot = PlanPricingCalculator::buildPlanSnapshot($plan, $school);
            $school->update([
                'subscription_plan_snapshot' => $snapshot,
                'subscription_price' => $snapshot['gross_amount'],
            ]);

            $principalName = ! empty($v['principal_name']) ? trim($v['principal_name']) : 'مدير ' . $school->name;
            $principalPhone = ! empty($v['principal_phone']) ? trim($v['principal_phone']) : null;

            User::create([
                'school_id' => $school->id,
                'name' => $principalName,
                'email' => $principalEmail,
                'national_id' => $principalNationalId,
                'phone' => $principalPhone,
                'password' => Hash::make($v['principal_password'] ?? ($principalNationalId ?: '12345678')),
                'role' => UserRole::PRINCIPAL->value,
            ]);

            $contract = $contractService->createFrozenContract(
                $school,
                $plan,
                $principalName,
                $principalNationalId ?: $principalEmail,
                $principalPhone,
                $autoActivate,
                $request->user()->id
            );

            return [$school, $contract];
        });

        $signUrl = url("/contracts/sign/{$contract->token}");
        $waText = "السلام عليكم،\nمرفق رابط توقيع عقد الاشتراك الإلكتروني لمدرسة ({$school->name}) في منصة مِدراك:\n{$signUrl}";
        $waPhone = preg_replace('/[^0-9]/', '', (string) ($contract->principal_phone ?? ''));
        if (str_starts_with($waPhone, '05')) {
            $waPhone = '966' . substr($waPhone, 1);
        }
        $waUrl = 'https://wa.me/' . $waPhone . '?text=' . rawurlencode($waText);

        return response()->json([
            'message' => 'تم إنشاء المدرسة وإصدار العقد الإلكتروني المجمد بنجاح.',
            'school' => [
                'id' => $school->id,
                'name' => $school->name,
                'education_type_label' => $school->educationTypeLabel(),
            ],
            'contract' => [
                'id' => $contract->id,
                'contract_number' => $contract->contract_number,
                'token' => $contract->token,
                'status' => $contract->status,
                'sign_url' => $signUrl,
                'whatsapp_url' => $waUrl,
                'principal_phone' => $contract->principal_phone ?? '',
            ],
        ], 201);
    }

    /**
     * Sync complex sub-school branches while preserving existing stamps when branch IDs are kept.
     *
     * @param  array<int, array<string, mixed>>  $branches
     */
    private function syncSchoolBranches(School $school, array $branches): void
    {
        $keptIds = [];
        $order = 1;

        foreach ($branches as $row) {
            $name = trim((string) ($row['name'] ?? ''));
            if ($name === '') {
                continue;
            }
            $ministryCode = ! empty($row['ministry_code']) ? trim((string) $row['ministry_code']) : null;
            $branchId = ! empty($row['id']) ? (int) $row['id'] : null;

            if ($branchId) {
                $existing = $school->branches()->where('id', $branchId)->first();
                if ($existing) {
                    $existing->update([
                        'name' => $name,
                        'ministry_code' => $ministryCode,
                        'sort_order' => $order++,
                    ]);
                    $keptIds[] = $existing->id;
                    continue;
                }
            }

            $created = $school->branches()->create([
                'name' => $name,
                'ministry_code' => $ministryCode,
                'sort_order' => $order++,
            ]);
            $keptIds[] = $created->id;
        }

        $school->branches()->whereNotIn('id', $keptIds)->delete();
    }
}
