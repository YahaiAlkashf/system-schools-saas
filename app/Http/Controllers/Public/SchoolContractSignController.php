<?php

namespace App\Http\Controllers\Public;

use App\Enums\SchoolContractStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\SignSchoolContractRequest;
use App\Models\PlatformElectronicContract;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\User;
use App\Notifications\ContractSignedNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;

class SchoolContractSignController extends Controller
{
    public function show(string $token): Response
    {
        $contract = SchoolContract::with('school:id,name,city,stage,education_type')
            ->where('token', $token)
            ->first();

        if ($contract) {
            $isSigned = $contract->status === SchoolContractStatus::SIGNED;
            $isExpired = $contract->expires_at && $contract->expires_at->isPast() && ! $isSigned;
            $owner = User::where('role', UserRole::SUPER_ADMIN->value)
                ->whereNotNull('signature_data')
                ->first(['name', 'signature_data']);

            return Inertia::render('Public/SchoolContractSign', [
                'isLegacy' => false,
                'isExpired' => $isExpired,
                'ownerSignature' => $owner?->signature_data,
                'ownerName' => $owner?->name ?? 'مالك المنصة',
                'contract' => [
                    'contract_number' => $contract->contract_number,
                    'school_name' => $contract->school?->name ?? '',
                    'education_type_label' => $contract->education_type_label,
                    'principal_name' => $contract->principal_name ?? '',
                    'plan_name' => $contract->plan_snapshot['name'] ?? '',
                    'gross_amount' => (float) ($contract->plan_snapshot['gross_amount'] ?? 0),
                    'rendered_body' => $contract->rendered_body,
                    'status' => $isExpired ? SchoolContractStatus::EXPIRED->value : ($contract->status instanceof SchoolContractStatus ? $contract->status->value : (string) $contract->status),
                    'signature_data' => $contract->signature_data,
                    'signed_at' => $contract->signed_at?->format('Y-m-d H:i'),
                    'token' => $contract->token,
                ],
            ]);
        }

        // Fallback to legacy Phase 15 PlatformElectronicContract
        $legacy = PlatformElectronicContract::where('signed_token', $token)->firstOrFail();

        return Inertia::render('Public/ElectronicContractSign', [
            'contract' => [
                'contract_number' => $legacy->contract_number,
                'school_name' => $legacy->school_name,
                'principal_name' => $legacy->principal_name,
                'total_value' => (float) $legacy->total_value,
                'addons_summary' => $legacy->addons_summary ?? '',
                'contract_terms' => $legacy->contract_terms,
                'signed_at' => $legacy->signed_at?->format('Y-m-d H:i'),
                'signed_token' => $legacy->signed_token,
            ],
        ]);
    }

    public function sign(SignSchoolContractRequest $request, string $token): JsonResponse
    {
        $contract = SchoolContract::with('school')->where('token', $token)->first();

        if (! $contract) {
            $legacy = PlatformElectronicContract::where('signed_token', $token)->firstOrFail();
            if (! $legacy->signed_at) {
                $legacy->update(['signed_at' => now()]);
            }

            return response()->json([
                'message' => 'تم توثيق وتوقيع العقد الإلكتروني بنجاح.',
                'signed_at' => $legacy->fresh()->signed_at?->format('Y-m-d H:i'),
            ]);
        }

        if ($contract->status === SchoolContractStatus::SIGNED) {
            return response()->json([
                'message' => 'هذا العقد موقّع مسبقاً ولا يمكن إعادة توقيعه.',
            ], 422);
        }

        if ($contract->expires_at && $contract->expires_at->isPast()) {
            $contract->update(['status' => SchoolContractStatus::EXPIRED]);

            return response()->json([
                'message' => 'انتهت صلاحية رابط التوقيع لهذا العقد.',
            ], 422);
        }

        $validated = $request->validated();

        $contract->update([
            'signature_data' => $validated['signature_data'],
            'status' => SchoolContractStatus::SIGNED,
            'signed_at' => now(),
            'signed_ip' => $request->ip(),
        ]);

        $school = $contract->school;
        $activated = false;

        if ($school) {
            $cycle = $contract->plan_snapshot['billing_cycle'] ?? 'annual';
            $endsAt = match ($cycle) {
                'monthly' => now()->addMonth()->toDateString(),
                'semi_annual' => now()->addMonths(6)->toDateString(),
                default => now()->addYear()->toDateString(),
            };

            if ($contract->auto_activate_on_sign) {
                $school->update([
                    'is_active' => true,
                    'is_trial' => false,
                    'pending_payment_activation' => false,
                    'subscription_plan_id' => $contract->subscription_plan_id,
                    'subscription_plan_snapshot' => $contract->plan_snapshot,
                    'subscription_price' => (float) ($contract->plan_snapshot['gross_amount'] ?? 0),
                    'subscription_starts_at' => now()->toDateString(),
                    'subscription_ends_at' => $endsAt,
                ]);
                $activated = true;
            } else {
                $school->update([
                    'is_active' => false,
                    'pending_payment_activation' => true,
                    'subscription_plan_id' => $contract->subscription_plan_id,
                    'subscription_plan_snapshot' => $contract->plan_snapshot,
                ]);
            }

            $superAdmins = User::where('role', UserRole::SUPER_ADMIN->value)->get();
            if ($superAdmins->isNotEmpty()) {
                Notification::send($superAdmins, new ContractSignedNotification($school, $contract, $activated));
            }
        }

        return response()->json([
            'message' => $activated
                ? 'تم توقيع العقد بنجاح وتفعيل اشتراك المدرسة فوراً!'
                : 'تم توقيع العقد بنجاح — حساب المدرسة بانتظار تأكيد الدفع والتفعيل من إدارة المنصة.',
            'signed_at' => $contract->fresh()->signed_at?->format('Y-m-d H:i'),
            'activated' => $activated,
        ]);
    }
}
