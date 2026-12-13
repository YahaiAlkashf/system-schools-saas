<?php

namespace Tests\Feature\Principal;

use App\Enums\BudgetCategory;
use App\Enums\FinancialTransactionType;
use App\Enums\PaymentMethod;
use App\Enums\UserRole;
use App\Enums\VendorCategory;
use App\Models\School;
use App\Models\SchoolFinancialTransaction;
use App\Models\SchoolVendor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceOperationsTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $schoolName = 'مدرسة الميزانية'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'الثانوية',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    public function test_principal_can_view_finance_operations_page(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)
            ->get('/principal/finance/operations')
            ->assertOk();
    }

    public function test_principal_can_manage_budget_allocations_transactions_vendors_and_export_csv(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        // 1. Save budget allocations
        $this->actingAs($principal)
            ->postJson('/principal/finance/operations/allocations', [
                'academic_year' => '1447-1448',
                'allocations' => [
                    ['category' => BudgetCategory::EQUIPMENT->value, 'allocated_amount' => 50000],
                    ['category' => BudgetCategory::MAINTENANCE->value, 'allocated_amount' => 20000],
                ],
            ])
            ->assertOk();

        // 2. Store Receipt (10,000), Expense (3,000 on operational), Custody Advance (1,500)
        $this->actingAs($principal)
            ->postJson('/principal/finance/operations/transactions', [
                'academic_year' => '1447-1448',
                'type' => FinancialTransactionType::RECEIPT->value,
                'payment_method' => PaymentMethod::BANK_TRANSFER->value,
                'amount' => 10000,
                'party_name' => 'إدارة التعليم',
                'description' => 'دفعة الميزانية التشغيلية الأولى',
                'transaction_date' => '2026-12-01',
            ])
            ->assertCreated()
            ->assertJsonPath('transaction.voucher_number', fn ($v) => str_starts_with($v, 'RCP-'));

        $expenseRes = $this->actingAs($principal)
            ->postJson('/principal/finance/operations/transactions', [
                'academic_year' => '1447-1448',
                'type' => FinancialTransactionType::EXPENSE->value,
                'budget_category' => BudgetCategory::EQUIPMENT->value,
                'payment_method' => PaymentMethod::CHEQUE->value,
                'amount' => 3000,
                'party_name' => 'مكتبة القرطاسية',
                'reference_no' => 'INV-101',
                'description' => 'توريد أحبار وأوراق تصوير',
                'transaction_date' => '2026-12-02',
            ])
            ->assertCreated();

        $expenseId = $expenseRes->json('transaction.id');

        $this->actingAs($principal)
            ->postJson('/principal/finance/operations/transactions', [
                'academic_year' => '1447-1448',
                'type' => FinancialTransactionType::CUSTODY_ADVANCE->value,
                'payment_method' => PaymentMethod::CASH->value,
                'amount' => 1500,
                'party_name' => 'رائد النشاط',
                'description' => 'سلفة مصروفات الحفل الختامي',
                'transaction_date' => '2026-12-03',
            ])
            ->assertCreated();

        // 3. Store Vendor
        $vendorRes = $this->actingAs($principal)
            ->postJson('/principal/finance/operations/vendors', [
                'name' => 'مؤسسة الصيانة المتكاملة',
                'category' => VendorCategory::MAINTENANCE_CLEANING->value,
                'contact_person' => 'أحمد الحربي',
                'phone' => '0501234567',
                'contract_number' => 'CNT-2026-01',
                'rating' => 'ممتاز',
            ])
            ->assertCreated();

        $vendorId = $vendorRes->json('vendor.id');

        // 4. Verify live Budget vs Actual math & net balance (10000 - 3000 - 1500 = 5500)
        $dataRes = $this->actingAs($principal)
            ->getJson('/principal/finance/operations/data?academic_year=1447-1448')
            ->assertOk();

        $this->assertEquals(10000.0, (float) $dataRes->json('summary.total_receipts'));
        $this->assertEquals(3000.0, (float) $dataRes->json('summary.total_expenses'));
        $this->assertEquals(1500.0, (float) $dataRes->json('summary.total_custody'));
        $this->assertEquals(5500.0, (float) $dataRes->json('summary.net_balance'));
        $this->assertEquals(70000.0, (float) $dataRes->json('summary.total_allocated'));

        $operationalRow = collect($dataRes->json('budget_vs_actual'))
            ->firstWhere('category', BudgetCategory::EQUIPMENT->value);
        $this->assertEquals(50000.0, (float) $operationalRow['allocated']);
        $this->assertEquals(3000.0, (float) $operationalRow['spent']);
        $this->assertEquals(47000.0, (float) $operationalRow['remaining']);
        $this->assertEquals(6, $operationalRow['utilization_pct']);

        // 5. CSV Export
        $this->actingAs($principal)
            ->get('/principal/finance/operations/export')
            ->assertOk();

        // 6. Delete Transaction & Vendor
        $this->actingAs($principal)
            ->deleteJson("/principal/finance/operations/transactions/{$expenseId}")
            ->assertOk();

        $this->actingAs($principal)
            ->deleteJson("/principal/finance/operations/vendors/{$vendorId}")
            ->assertOk();
    }

    public function test_principal_cannot_delete_other_school_transaction_or_vendor(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('المدرسة أ');
        [, $principalB] = $this->createPrincipalWithSchool('المدرسة ب');

        $tx = SchoolFinancialTransaction::create([
            'school_id' => $schoolA->id,
            'academic_year' => '1447-1448',
            'voucher_number' => 'EXP-2026-0001',
            'type' => FinancialTransactionType::EXPENSE,
            'budget_category' => BudgetCategory::EQUIPMENT,
            'payment_method' => PaymentMethod::CASH,
            'amount' => 500,
            'description' => 'سند مدرسة أ',
            'transaction_date' => '2026-12-01',
        ]);

        $vendor = SchoolVendor::create([
            'school_id' => $schoolA->id,
            'name' => 'مورد مدرسة أ',
            'category' => VendorCategory::MAINTENANCE_CLEANING,
        ]);

        $this->actingAs($principalB)
            ->deleteJson("/principal/finance/operations/transactions/{$tx->id}")
            ->assertForbidden();

        $this->actingAs($principalB)
            ->deleteJson("/principal/finance/operations/vendors/{$vendor->id}")
            ->assertForbidden();
    }
}
