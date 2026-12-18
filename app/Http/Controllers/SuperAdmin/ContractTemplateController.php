<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\SchoolContractStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\SaveContractTemplateRequest;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\User;
use App\Services\ContractTemplateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContractTemplateController extends Controller
{
    public function __construct(private readonly ContractTemplateService $service) {}

    public function index(): Response
    {
        $template = $this->service->getDefaultTemplate();

        $owner = User::where('role', UserRole::SUPER_ADMIN->value)
            ->whereNotNull('signature_data')
            ->first(['name', 'signature_data']);

        return Inertia::render('SuperAdmin/ContractTemplates', [
            'ownerSignature' => $owner?->signature_data,
            'ownerName' => $owner?->name ?? 'مالك المنصة',
            'template' => [
                'id' => $template->id,
                'name' => $template->name,
                'body' => $template->body,
                'updated_at' => $template->updated_at?->format('Y-m-d H:i'),
            ],
            'variables' => collect(ContractTemplateService::VARIABLES)->map(fn ($label, $key) => [
                'key' => $key,
                'label' => $label,
            ])->values(),
            'contracts' => SchoolContract::with('school:id,name,is_active,pending_payment_activation,education_type')
                ->latest('id')
                ->get()
                ->map(fn (SchoolContract $c) => [
                    'id' => $c->id,
                    'contract_number' => $c->contract_number,
                    'school_id' => $c->school_id,
                    'school_name' => $c->school?->name ?? '—',
                    'education_type_label' => $c->education_type_label,
                    'plan_name' => $c->plan_snapshot['name'] ?? '—',
                    'gross_amount' => (float) ($c->plan_snapshot['gross_amount'] ?? 0),
                    'status' => $c->status instanceof SchoolContractStatus ? $c->status->value : (string) $c->status,
                    'status_label' => $c->status instanceof SchoolContractStatus ? $c->status->label() : (string) $c->status,
                    'auto_activate_on_sign' => (bool) $c->auto_activate_on_sign,
                    'school_pending_payment' => (bool) ($c->school?->pending_payment_activation ?? false),
                    'principal_name' => $c->principal_name ?? '',
                    'principal_phone' => $c->principal_phone ?? '',
                    'sign_url' => url("/contracts/sign/{$c->token}"),
                    'signed_at' => $c->signed_at?->format('Y-m-d H:i'),
                    'rendered_body' => $c->rendered_body,
                    'has_signature' => ! empty($c->signature_data),
                ]),
        ]);
    }

    public function saveTemplate(SaveContractTemplateRequest $request): JsonResponse
    {
        $v = $request->validated();

        $template = $this->service->getDefaultTemplate();
        $template->update([
            'name' => trim($v['name']),
            'body' => $v['body'],
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ مسودة العقد الإلكتروني بنجاح. التعديلات تسري على العقود الجديدة فقط ولن تؤثر على العقود السابقة.',
            'updated_at' => $template->fresh()->updated_at?->format('Y-m-d H:i'),
        ]);
    }

    public function activateSchool(SchoolContract $contract): JsonResponse
    {
        $school = School::findOrFail($contract->school_id);
        $cycle = $contract->plan_snapshot['billing_cycle'] ?? 'annual';
        $endsAt = match ($cycle) {
            'monthly' => now()->addMonth()->toDateString(),
            'semi_annual' => now()->addMonths(6)->toDateString(),
            default => now()->addYear()->toDateString(),
        };

        $school->update([
            'is_active' => true,
            'is_trial' => false,
            'pending_payment_activation' => false,
            'subscription_plan_snapshot' => $contract->plan_snapshot,
            'subscription_price' => (float) ($contract->plan_snapshot['gross_amount'] ?? 0),
            'subscription_starts_at' => now()->toDateString(),
            'subscription_ends_at' => $endsAt,
        ]);

        return response()->json([
            'message' => "تم تأكيد الدفع وتفعيل اشتراك مدرسة ({$school->name}) بنجاح.",
        ]);
    }
}
