<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\UpdateDefaultSubscriptionPriceRequest;
use App\Http\Requests\SuperAdmin\UpdateSchoolSubscriptionRequest;
use App\Models\PlatformSetting;
use App\Models\School;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $payload = $this->buildPayload($request->input('search'), $request->input('filter'));

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('SuperAdmin/Subscriptions', [
            'initialData' => $payload,
        ]);
    }

    public function updateDefaultPrice(UpdateDefaultSubscriptionPriceRequest $request): JsonResponse
    {
        $validated = $request->validated();

        PlatformSetting::setValue(
            PlatformSetting::KEY_DEFAULT_ANNUAL_PRICE,
            number_format((float) $validated['default_annual_price'], 2, '.', '')
        );

        return response()->json([
            'message' => 'تم تحديث السعر الافتراضي للاشتراك السنوي بنجاح.',
            'data' => $this->buildPayload(),
        ]);
    }

    public function updateSchool(UpdateSchoolSubscriptionRequest $request, School $school): JsonResponse
    {
        $validated = $request->validated();

        $school->update([
            'subscription_price' => $validated['subscription_price'] ?? $school->subscription_price,
            'subscription_starts_at' => $validated['subscription_starts_at'] ?? null,
            'subscription_ends_at' => $validated['subscription_ends_at'] ?? null,
            'is_active' => (bool) $validated['is_active'],
            'subscription_notes' => $validated['subscription_notes'] ?? null,
        ]);

        return response()->json([
            'message' => "تم تحديث بيانات اشتراك مدرسة ({$school->name}) بنجاح.",
            'data' => $this->buildPayload(),
        ]);
    }

    public function renewYear(Request $request, School $school): JsonResponse
    {
        $today = now()->startOfDay();
        $baseDate = ($school->subscription_ends_at && $school->subscription_ends_at->isFuture())
            ? $school->subscription_ends_at->copy()
            : $today->copy();

        $school->update([
            'is_active' => true,
            'is_trial' => false,
            'subscription_price' => $school->subscription_price ?? PlatformSetting::defaultAnnualPrice(),
            'subscription_starts_at' => $school->subscription_starts_at ?? $today->toDateString(),
            'subscription_ends_at' => $baseDate->addYear()->toDateString(),
        ]);

        return response()->json([
            'message' => "تم تجديد اشتراك مدرسة ({$school->name}) لمدة سنة إضافية وتفعيلها بنجاح.",
            'data' => $this->buildPayload(),
        ]);
    }

    public function toggle(Request $request, School $school): JsonResponse
    {
        $nextActive = ! $school->is_active;
        $updates = ['is_active' => $nextActive];

        // If activating an expired school, grant a fresh 1-year subscription from today
        if ($nextActive && $school->isSubscriptionExpired()) {
            $updates['subscription_starts_at'] = now()->toDateString();
            $updates['subscription_ends_at'] = now()->addYear()->toDateString();
            if ($school->subscription_price === null) {
                $updates['subscription_price'] = PlatformSetting::defaultAnnualPrice();
            }
        }

        $school->update($updates);

        return response()->json([
            'message' => $nextActive
                ? "تم تفعيل اشتراك مدرسة ({$school->name}) بنجاح."
                : "تم إيقاف اشتراك مدرسة ({$school->name}) وتعطيل الدخول.",
            'data' => $this->buildPayload(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildPayload(?string $search = null, ?string $filter = null): array
    {
        $defaultPrice = PlatformSetting::defaultAnnualPrice();

        $allPaidSchools = School::query()
            ->where('is_trial', false)
            ->withCount(['users', 'students'])
            ->latest()
            ->get();

        $activeCount = 0;
        $inactiveOrExpiredCount = 0;
        $expiringSoonCount = 0;
        $activeAnnualRevenue = 0.0;

        $mapped = $allPaidSchools->map(function (School $school) use (
            $defaultPrice,
            &$activeCount,
            &$inactiveOrExpiredCount,
            &$expiringSoonCount,
            &$activeAnnualRevenue
        ) {
            $status = $school->subscriptionStatus();
            $days = $school->daysRemaining();
            $price = $school->subscription_price !== null ? (float) $school->subscription_price : $defaultPrice;

            if ($status === 'active') {
                $activeCount++;
                $activeAnnualRevenue += $price;
                if ($days !== null && $days >= 0 && $days <= 30) {
                    $expiringSoonCount++;
                }
            } else {
                $inactiveOrExpiredCount++;
            }

            return [
                'id' => $school->id,
                'code' => $school->code,
                'name' => $school->name,
                'stage' => $school->stage ?? 'مجمع كامل',
                'city' => $school->city ?? 'الرياض',
                'is_active' => (bool) $school->is_active,
                'subscription_status' => $status,
                'subscription_price' => $school->subscription_price !== null ? (float) $school->subscription_price : null,
                'effective_price' => $price,
                'subscription_starts_at' => $school->subscription_starts_at?->toDateString(),
                'subscription_ends_at' => $school->subscription_ends_at?->toDateString(),
                'days_remaining' => $days,
                'subscription_notes' => $school->subscription_notes ?? '',
                'users_count' => (int) $school->users_count,
                'students_count' => (int) $school->students_count,
            ];
        });

        if ($search) {
            $needle = mb_strtolower(trim($search));
            $mapped = $mapped->filter(
                fn ($s) => str_contains(mb_strtolower($s['name']), $needle)
                    || str_contains(mb_strtolower($s['city']), $needle)
                    || str_contains(mb_strtolower($s['code']), $needle)
            );
        }

        if ($filter && $filter !== 'all') {
            $mapped = $mapped->filter(function ($s) use ($filter) {
                return match ($filter) {
                    'active' => $s['subscription_status'] === 'active',
                    'expired' => $s['subscription_status'] === 'expired',
                    'inactive' => $s['subscription_status'] === 'inactive',
                    'expiring_soon' => $s['subscription_status'] === 'active'
                        && $s['days_remaining'] !== null
                        && $s['days_remaining'] <= 30,
                    default => true,
                };
            });
        }

        return [
            'default_annual_price' => $defaultPrice,
            'stats' => [
                'active_count' => $activeCount,
                'inactive_or_expired_count' => $inactiveOrExpiredCount,
                'expiring_soon_count' => $expiringSoonCount,
                'active_annual_revenue' => round($activeAnnualRevenue, 2),
            ],
            'schools' => $mapped->values()->all(),
        ];
    }
}
