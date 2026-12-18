<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\EducationType;
use App\Enums\TrialDurationUnit;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\ExtendTrialSchoolRequest;
use App\Http\Requests\SuperAdmin\StoreTrialSchoolRequest;
use App\Models\PlatformSetting;
use App\Models\School;
use App\Models\Student;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Services\DemoSchoolDataService;
use App\Services\PlanPricingCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class TrialSchoolController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $payload = $this->buildPayload();

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('SuperAdmin/Trials', [
            'initialData' => $payload,
        ]);
    }

    public function store(StoreTrialSchoolRequest $request, DemoSchoolDataService $demoSeeder): JsonResponse
    {
        $v = $request->validated();

        $durationValue = (int) ($v['duration_value'] ?? $v['trial_days'] ?? 2);
        $durationUnit = TrialDurationUnit::tryFrom((string) ($v['duration_unit'] ?? 'day')) ?? TrialDurationUnit::DAY;

        if (! empty($v['trial_ends_at'])) {
            $trialEndsAt = \Carbon\Carbon::parse($v['trial_ends_at'])->endOfDay();
        } else {
            $trialEndsAt = $durationUnit->addTo(now(), $durationValue);
        }

        $plan = ! empty($v['subscription_plan_id'])
            ? SubscriptionPlan::find($v['subscription_plan_id'])
            : null;

        $school = DB::transaction(function () use ($v, $trialEndsAt, $durationValue, $durationUnit, $plan, $demoSeeder) {
            $school = School::create([
                'name' => trim($v['school_name']),
                'education_type' => $v['education_type'],
                'stage' => ! empty($v['stage']) ? trim($v['stage']) : 'مجمع كامل',
                'city' => ! empty($v['city']) ? trim($v['city']) : 'الرياض',
                'is_active' => true,
                'is_trial' => true,
                'subscription_plan_id' => $plan?->id,
                'subscription_price' => 0,
                'subscription_starts_at' => now()->toDateString(),
                'subscription_ends_at' => $trialEndsAt->toDateString(),
                'trial_ends_at' => $trialEndsAt,
                'trial_duration_value' => $durationValue,
                'trial_duration_unit' => $durationUnit->value,
                'subscription_notes' => $v['subscription_notes'] ?? null,
            ]);

            if ($plan) {
                $school->update([
                    'subscription_plan_snapshot' => PlanPricingCalculator::buildPlanSnapshot($plan, $school),
                ]);
            }

            $principal = User::create([
                'school_id' => $school->id,
                'name' => trim($v['principal_name']),
                'email' => trim($v['principal_email']),
                'phone' => ! empty($v['principal_phone']) ? trim($v['principal_phone']) : null,
                'password' => Hash::make($v['principal_password']),
                'role' => UserRole::PRINCIPAL->value,
            ]);

            $demoSeeder->seedForSchool($school, $principal);

            return $school;
        });

        return response()->json([
            'message' => "تم إنشاء المدرسة التجريبية ({$school->name}) وتعبئتها بالبيانات التجريبية بنجاح.",
            'data' => $this->buildPayload(),
        ], 201);
    }

    public function extend(ExtendTrialSchoolRequest $request, School $school): JsonResponse
    {
        $v = $request->validated();

        if (! empty($v['trial_ends_at'])) {
            $newEnd = \Carbon\Carbon::parse($v['trial_ends_at'])->endOfDay();
        } else {
            $days = (int) ($v['extend_days'] ?? 3);
            $base = ($school->trial_ends_at && $school->trial_ends_at->isFuture())
                ? $school->trial_ends_at->copy()
                : (($school->subscription_ends_at && $school->subscription_ends_at->isFuture())
                    ? $school->subscription_ends_at->copy()
                    : now()->startOfDay());
            $newEnd = $base->addDays($days);
        }

        $newEndDate = $newEnd->toDateString();

        $school->update([
            'is_active' => true,
            'trial_ends_at' => $newEnd,
            'subscription_ends_at' => $newEndDate,
        ]);

        return response()->json([
            'message' => "تم تمديد فترة التجربة لمدرسة ({$school->name}) حتى {$newEndDate} وتفعيلها بنجاح.",
            'data' => $this->buildPayload(),
        ]);
    }

    public function convertToPaid(Request $request, School $school): JsonResponse
    {
        $validated = $request->validate([
            'subscription_price' => ['nullable', 'numeric', 'min:0', 'max:999999'],
            'clear_demo_data' => ['nullable', 'boolean'],
        ]);

        if ($request->boolean('clear_demo_data')) {
            Student::where('school_id', $school->id)->delete();
            User::where('school_id', $school->id)
                ->where('role', '!=', UserRole::PRINCIPAL->value)
                ->where('email', 'like', '%@demo.local')
                ->delete();
        }

        $price = $validated['subscription_price'] ?? PlatformSetting::defaultAnnualPrice();

        $school->update([
            'is_trial' => false,
            'is_active' => true,
            'trial_ends_at' => null,
            'subscription_price' => $price,
            'subscription_starts_at' => now()->toDateString(),
            'subscription_ends_at' => now()->addYear()->toDateString(),
        ]);

        return response()->json([
            'message' => "تمت ترقية مدرسة ({$school->name}) إلى اشتراك سنوي رسمي بنجاح.",
            'data' => $this->buildPayload(),
        ]);
    }

    public function destroy(School $school): JsonResponse
    {
        $name = $school->name;
        $school->delete();

        return response()->json([
            'message' => "تم حذف الحساب التجريبي ({$name}) بنجاح.",
            'data' => $this->buildPayload(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildPayload(): array
    {
        $trials = School::query()
            ->where('is_trial', true)
            ->with(['users' => fn ($q) => $q->where('role', UserRole::PRINCIPAL->value)->select(['id', 'school_id', 'name', 'email', 'phone'])])
            ->withCount(['users', 'students'])
            ->latest()
            ->get();

        $activeCount = 0;
        $expiredCount = 0;

        $mapped = $trials->map(function (School $school) use (&$activeCount, &$expiredCount) {
            $status = $school->subscriptionStatus();
            if ($status === 'active') {
                $activeCount++;
            } else {
                $expiredCount++;
            }

            $principal = $school->users->first();

            return [
                'id' => $school->id,
                'code' => $school->code,
                'name' => $school->name,
                'education_type' => $school->education_type?->value ?? (string) $school->education_type,
                'education_type_label' => $school->educationTypeLabel(),
                'plan_name' => $school->subscription_plan_snapshot['name'] ?? null,
                'stage' => $school->stage ?? 'مجمع كامل',
                'city' => $school->city ?? 'الرياض',
                'is_active' => (bool) $school->is_active,
                'subscription_status' => $status,
                'subscription_starts_at' => $school->subscription_starts_at?->toDateString(),
                'subscription_ends_at' => $school->subscription_ends_at?->toDateString(),
                'trial_ends_at' => $school->trial_ends_at?->format('Y-m-d H:i'),
                'trial_duration_value' => $school->trial_duration_value,
                'trial_duration_unit' => $school->trial_duration_unit,
                'days_remaining' => $school->daysRemaining(),
                'subscription_notes' => $school->subscription_notes ?? '',
                'users_count' => (int) $school->users_count,
                'students_count' => (int) $school->students_count,
                'principal' => $principal ? [
                    'name' => $principal->name,
                    'email' => $principal->email,
                    'phone' => $principal->phone ?? '',
                ] : null,
            ];
        })->values()->all();

        return [
            'default_annual_price' => PlatformSetting::defaultAnnualPrice(),
            'education_types' => EducationType::options(),
            'duration_units' => TrialDurationUnit::options(),
            'plans' => SubscriptionPlan::where('is_active', true)->orderBy('id')->get(['id', 'name', 'price', 'billing_cycle', 'allowed_toolkit_keys'])->map(fn (SubscriptionPlan $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'price' => (float) $p->price,
                'toolkits_count' => is_array($p->allowed_toolkit_keys) ? count($p->allowed_toolkit_keys) : 12,
            ])->values()->all(),
            'stats' => [
                'total_trials' => count($mapped),
                'active_trials' => $activeCount,
                'expired_trials' => $expiredCount,
            ],
            'trials' => $mapped,
        ];
    }
}
