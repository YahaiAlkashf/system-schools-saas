<?php

namespace App\Http\Controllers\Principal;

use App\Enums\BudgetCategory;
use App\Enums\FinancialTransactionType;
use App\Enums\PaymentMethod;
use App\Enums\VendorCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveBudgetAllocationsRequest;
use App\Http\Requests\Principal\StoreFinancialTransactionRequest;
use App\Http\Requests\Principal\StoreVendorRequest;
use App\Models\SchoolBudgetAllocation;
use App\Models\SchoolFinancialTransaction;
use App\Models\SchoolVendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FinanceOperationsController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Principal/FinanceOperations', [
            'schoolName' => $request->user()->school?->name ?? '',
            'budgetCategories' => collect(BudgetCategory::cases())->map(fn (BudgetCategory $c) => [
                'value' => $c->value,
                'label' => $c->label(),
            ])->values(),
            'transactionTypes' => collect(FinancialTransactionType::cases())->map(fn (FinancialTransactionType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'paymentMethods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->values(),
            'vendorCategories' => collect(VendorCategory::cases())->map(fn (VendorCategory $v) => [
                'value' => $v->value,
                'label' => $v->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $year = trim((string) $request->input('academic_year', '1447-1448')) ?: '1447-1448';

        $allocationsMap = SchoolBudgetAllocation::where('school_id', $schoolId)
            ->where('academic_year', $year)
            ->get()
            ->keyBy(fn (SchoolBudgetAllocation $a) => $a->category->value);

        $allTx = SchoolFinancialTransaction::where('school_id', $schoolId)
            ->where('academic_year', $year)
            ->get();

        $totalReceipts = (float) $allTx->where('type', FinancialTransactionType::RECEIPT)->sum('amount');
        $totalExpenses = (float) $allTx->where('type', FinancialTransactionType::EXPENSE)->sum('amount');
        $totalCustody = (float) $allTx->where('type', FinancialTransactionType::CUSTODY_ADVANCE)->sum('amount');
        $netBalance = round($totalReceipts - $totalExpenses - $totalCustody, 2);

        $budgetVsActual = collect(BudgetCategory::cases())->map(function (BudgetCategory $cat) use ($allocationsMap, $allTx) {
            $allocated = (float) ($allocationsMap->get($cat->value)?->allocated_amount ?? 0);
            $spent = (float) $allTx
                ->where('type', FinancialTransactionType::EXPENSE)
                ->filter(fn (SchoolFinancialTransaction $tx) => $tx->budget_category?->value === $cat->value)
                ->sum('amount');
            $remaining = round($allocated - $spent, 2);
            $utilizationPct = $allocated > 0 ? (int) min(100, round(($spent / $allocated) * 100)) : 0;

            return [
                'category' => $cat->value,
                'label' => $cat->label(),
                'allocated' => round($allocated, 2),
                'spent' => round($spent, 2),
                'remaining' => $remaining,
                'utilization_pct' => $utilizationPct,
            ];
        })->values();

        $txQuery = SchoolFinancialTransaction::where('school_id', $schoolId)
            ->where('academic_year', $year);

        if ($type = FinancialTransactionType::tryFrom((string) $request->input('type', ''))) {
            $txQuery->where('type', $type->value);
        }

        if ($cat = BudgetCategory::tryFrom((string) $request->input('budget_category', ''))) {
            $txQuery->where('budget_category', $cat->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $txQuery->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('voucher_number', 'like', "%{$search}%")
                    ->orWhere('party_name', 'like', "%{$search}%")
                    ->orWhere('reference_no', 'like', "%{$search}%");
            });
        }

        $transactions = $txQuery
            ->latest('transaction_date')
            ->latest('id')
            ->get()
            ->map(fn (SchoolFinancialTransaction $tx) => [
                'id' => $tx->id,
                'voucher_number' => $tx->voucher_number,
                'type' => $tx->type->value,
                'type_label' => $tx->type->label(),
                'budget_category' => $tx->budget_category?->value,
                'budget_category_label' => $tx->budget_category?->label() ?? '—',
                'payment_method' => $tx->payment_method->value,
                'payment_method_label' => $tx->payment_method->label(),
                'amount' => (float) $tx->amount,
                'party_name' => $tx->party_name ?? '',
                'reference_no' => $tx->reference_no ?? '',
                'description' => $tx->description,
                'transaction_date' => $tx->transaction_date?->toDateString(),
            ]);

        $vendors = SchoolVendor::where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (SchoolVendor $v) => [
                'id' => $v->id,
                'name' => $v->name,
                'category' => $v->category->value,
                'category_label' => $v->category->label(),
                'contact_person' => $v->contact_person ?? '',
                'phone' => $v->phone ?? '',
                'contract_number' => $v->contract_number ?? '',
                'rating' => $v->rating ?? '',
                'notes' => $v->notes ?? '',
            ]);

        return response()->json([
            'academic_year' => $year,
            'summary' => [
                'total_allocated' => round($budgetVsActual->sum('allocated'), 2),
                'total_receipts' => round($totalReceipts, 2),
                'total_expenses' => round($totalExpenses, 2),
                'total_custody' => round($totalCustody, 2),
                'net_balance' => $netBalance,
            ],
            'budget_vs_actual' => $budgetVsActual,
            'transactions' => $transactions,
            'vendors' => $vendors,
        ]);
    }

    public function saveAllocations(SaveBudgetAllocationsRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        foreach ($v['allocations'] as $row) {
            SchoolBudgetAllocation::updateOrCreate(
                [
                    'school_id' => $schoolId,
                    'academic_year' => $v['academic_year'],
                    'category' => $row['category'],
                ],
                [
                    'allocated_amount' => $row['allocated_amount'],
                ]
            );
        }

        return response()->json([
            'message' => 'تم حفظ سقوف الموازنة التقديرية بنجاح.',
        ]);
    }

    public function storeTransaction(StoreFinancialTransactionRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $type = FinancialTransactionType::from($v['type']);
        $prefix = match ($type) {
            FinancialTransactionType::RECEIPT => 'RCP',
            FinancialTransactionType::EXPENSE => 'EXP',
            FinancialTransactionType::CUSTODY_ADVANCE => 'CST',
        };

        $seq = SchoolFinancialTransaction::withTrashed()
            ->where('school_id', $user->school_id)
            ->count() + 1;
        $voucherNumber = sprintf('%s-%s-%04d', $prefix, now()->format('Y'), $seq);

        $tx = SchoolFinancialTransaction::create([
            'school_id' => $user->school_id,
            'academic_year' => $v['academic_year'] ?: '1447-1448',
            'voucher_number' => $voucherNumber,
            'type' => $type,
            'budget_category' => $v['budget_category'] ?? null,
            'payment_method' => $v['payment_method'],
            'amount' => $v['amount'],
            'party_name' => $v['party_name'] ?? null,
            'reference_no' => $v['reference_no'] ?? null,
            'description' => trim($v['description']),
            'transaction_date' => $v['transaction_date'],
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم اعتماد وتسجيل الحركة المالية بنجاح.',
            'transaction' => [
                'id' => $tx->id,
                'voucher_number' => $tx->voucher_number,
            ],
        ], 201);
    }

    public function destroyTransaction(Request $request, SchoolFinancialTransaction $transaction): JsonResponse
    {
        if ($transaction->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الحركة المالية.');
        }

        $transaction->delete();

        return response()->json([
            'message' => 'تم حذف السند المالي بنجاح.',
        ]);
    }

    public function storeVendor(StoreVendorRequest $request): JsonResponse
    {
        $v = $request->validated();

        $vendor = SchoolVendor::create([
            'school_id' => $request->user()->school_id,
            'name' => trim($v['name']),
            'category' => $v['category'],
            'contact_person' => $v['contact_person'] ?? null,
            'phone' => $v['phone'] ?? null,
            'contract_number' => $v['contract_number'] ?? null,
            'rating' => $v['rating'] ?? null,
            'notes' => $v['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم حفظ ملف المورّد / الشركة بنجاح.',
            'vendor' => ['id' => $vendor->id],
        ], 201);
    }

    public function destroyVendor(Request $request, SchoolVendor $vendor): JsonResponse
    {
        if ($vendor->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا المورّد.');
        }

        $vendor->delete();

        return response()->json([
            'message' => 'تم حذف ملف المورّد بنجاح.',
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $schoolId = $request->user()->school_id;
        $rows = SchoolFinancialTransaction::where('school_id', $schoolId)
            ->latest('transaction_date')
            ->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'رقم السند',
                'النوع',
                'البند',
                'طريقة الدفع',
                'المبلغ (ريال)',
                'الجهة / المستفيد',
                'المرجع / الفاتورة',
                'البيان',
                'التاريخ',
            ]);

            foreach ($rows as $tx) {
                fputcsv($out, [
                    $tx->voucher_number,
                    $tx->type->label(),
                    $tx->budget_category?->label() ?? '—',
                    $tx->payment_method->label(),
                    $tx->amount,
                    $tx->party_name ?? '',
                    $tx->reference_no ?? '',
                    $tx->description,
                    $tx->transaction_date?->toDateString() ?? '',
                ]);
            }

            fclose($out);
        }, 'school-finance-ledger-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
