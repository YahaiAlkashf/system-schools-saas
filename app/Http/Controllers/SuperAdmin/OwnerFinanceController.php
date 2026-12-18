<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\InvoiceStatus;
use App\Enums\OwnerExpenseCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\StoreElectronicContractRequest;
use App\Http\Requests\SuperAdmin\StoreOwnerExpenseRequest;
use App\Models\PlatformElectronicContract;
use App\Models\PlatformInvoice;
use App\Models\PlatformOwnerExpense;
use App\Models\School;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OwnerFinanceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/OwnerFinance', [
            'schools' => School::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function data(): JsonResponse
    {
        $expenses = PlatformOwnerExpense::latest('expense_date')->latest('id')->get()->map(fn (PlatformOwnerExpense $e) => [
            'id' => $e->id,
            'title' => $e->title,
            'category' => $e->category instanceof OwnerExpenseCategory ? $e->category->value : (string) $e->category,
            'category_label' => $e->category instanceof OwnerExpenseCategory ? $e->category->label() : (string) $e->category,
            'amount' => (float) $e->amount,
            'billing_cycle' => $e->billing_cycle,
            'expense_date' => $e->expense_date?->toDateString(),
            'notes' => $e->notes ?? '',
        ]);

        $contracts = PlatformElectronicContract::latest('id')->get()->map(fn (PlatformElectronicContract $c) => [
            'id' => $c->id,
            'contract_number' => $c->contract_number,
            'school_name' => $c->school_name,
            'principal_name' => $c->principal_name,
            'total_value' => (float) $c->total_value,
            'addons_summary' => $c->addons_summary ?? '',
            'signed_at' => $c->signed_at?->format('Y-m-d H:i'),
            'sign_url' => url("/contracts/sign/{$c->signed_token}"),
            'signed_token' => $c->signed_token,
        ]);

        $paidRevenue = (float) PlatformInvoice::where('status', InvoiceStatus::PAID->value)->sum('total_amount');
        $totalExpenses = (float) $expenses->sum('amount');
        $netProfit = round($paidRevenue - $totalExpenses, 2);

        return response()->json([
            'summary' => [
                'paid_revenue' => round($paidRevenue, 2),
                'total_expenses' => round($totalExpenses, 2),
                'net_profit' => $netProfit,
                'contracts_count' => $contracts->count(),
                'signed_contracts' => $contracts->whereNotNull('signed_at')->count(),
            ],
            'expenses' => $expenses,
            'contracts' => $contracts,
        ]);
    }

    public function storeExpense(StoreOwnerExpenseRequest $request): JsonResponse
    {
        $v = $request->validated();

        $exp = PlatformOwnerExpense::create([
            ...$v,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل المصروف التشغيلي/التأسيسي بنجاح.',
            'expense' => ['id' => $exp->id],
        ], 201);
    }

    public function destroyExpense(PlatformOwnerExpense $expense): JsonResponse
    {
        $expense->delete();

        return response()->json(['message' => 'تم حذف المصروف.']);
    }

    public function storeContract(StoreElectronicContractRequest $request): JsonResponse
    {
        $v = $request->validated();

        $contract = PlatformElectronicContract::create([
            ...$v,
            'contract_number' => 'CNT-' . now()->format('Ymd') . '-' . rand(100, 999),
            'signed_token' => Str::random(32),
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تم إصدار العقد الإلكتروني الملزم بنجاح.',
            'contract' => [
                'id' => $contract->id,
                'contract_number' => $contract->contract_number,
                'signed_token' => $contract->signed_token,
            ],
        ], 201);
    }

    public function showPublicContract(string $token): Response
    {
        $c = PlatformElectronicContract::where('signed_token', $token)->firstOrFail();

        return Inertia::render('Public/ElectronicContractSign', [
            'contract' => [
                'contract_number' => $c->contract_number,
                'school_name' => $c->school_name,
                'principal_name' => $c->principal_name,
                'total_value' => (float) $c->total_value,
                'addons_summary' => $c->addons_summary ?? '',
                'contract_terms' => $c->contract_terms,
                'signed_at' => $c->signed_at?->format('Y-m-d H:i'),
                'signed_token' => $c->signed_token,
            ],
        ]);
    }

    public function signPublicContract(string $token): JsonResponse
    {
        $c = PlatformElectronicContract::where('signed_token', $token)->firstOrFail();
        if (! $c->signed_at) {
            $c->update(['signed_at' => now()]);
        }

        return response()->json([
            'message' => 'تم توثيق وتوقيع العقد الإلكتروني بنجاح.',
            'signed_at' => $c->fresh()->signed_at?->format('Y-m-d H:i'),
        ]);
    }
}
